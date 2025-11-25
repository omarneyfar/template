import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { StripeService } from './stripe.service';
import type Stripe from 'stripe';

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);

  constructor(
    private prisma: PrismaService,
    private stripeService: StripeService,
  ) {}

  async create(createPaymentDto: CreatePaymentDto) {
    const { orderId, amount, method } = createPaymentDto;

    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { customer: true },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    const existingPayment = await this.prisma.payment.findUnique({
      where: { orderId },
    });

    if (existingPayment) {
      throw new BadRequestException('Payment already exists for this order');
    }

    let status: any = 'PENDING';

    if (method === 'WALLET') {
      if (order.customer.walletBalance < amount) {
        throw new BadRequestException('Insufficient wallet balance');
      }

      await this.prisma.customer.update({
        where: { id: order.customerId },
        data: {
          walletBalance: {
            decrement: amount,
          },
        },
      });

      status = 'COMPLETED';
    } else if (method === 'CASH') {
      status = 'PENDING';
    } else if (method === 'CARD') {
      status = 'COMPLETED';
    }

    const payment = await this.prisma.payment.create({
      data: {
        orderId,
        amount,
        method: method as any,
        status,
        transactionId: this.generateTransactionId(),
      },
    });

    if (status === 'COMPLETED') {
      await this.prisma.customer.update({
        where: { id: order.customerId },
        data: {
          loyaltyPoints: {
            increment: Math.floor(amount / 10),
          },
        },
      });
    }

    return payment;
  }

  async findByOrder(orderId: string) {
    const payment = await this.prisma.payment.findUnique({
      where: { orderId },
      include: {
        order: {
          include: {
            customer: {
              include: {
                user: {
                  select: {
                    firstName: true,
                    lastName: true,
                    email: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    return payment;
  }

  async updateStatus(id: string, status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED') {
    const payment = await this.prisma.payment.update({
      where: { id },
      data: { status: status as any },
    });

    if (status === 'COMPLETED') {
      const order = await this.prisma.order.findUnique({
        where: { id: payment.orderId },
      });

      await this.prisma.customer.update({
        where: { id: order.customerId },
        data: {
          loyaltyPoints: {
            increment: Math.floor(payment.amount / 10),
          },
        },
      });
    }

    return payment;
  }

  async refund(id: string) {
    const payment = await this.prisma.payment.findUnique({
      where: { id },
      include: { order: true },
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    if (payment.status !== 'COMPLETED') {
      throw new BadRequestException('Only completed payments can be refunded');
    }

    await this.prisma.payment.update({
      where: { id },
      data: { status: 'REFUNDED' },
    });

    if (payment.method === 'WALLET') {
      await this.prisma.customer.update({
        where: { id: payment.order.customerId },
        data: {
          walletBalance: {
            increment: payment.amount,
          },
        },
      });
    }

    return { message: 'Payment refunded successfully' };
  }

  async createStripePaymentIntent(orderId: string, amount: number, currency: string = 'usd') {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: {
        customer: {
          include: {
            user: true,
          },
        },
      },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    const existingPayment = await this.prisma.payment.findUnique({
      where: { orderId },
    });

    if (existingPayment) {
      if (existingPayment.status === 'COMPLETED') {
        throw new BadRequestException('Payment already completed for this order');
      }

      if (existingPayment.status === 'PENDING') {
        const paymentAge = Date.now() - existingPayment.createdAt.getTime();
        const THIRTY_MINUTES = 30 * 60 * 1000;

        if (paymentAge < THIRTY_MINUTES) {
          throw new BadRequestException('A pending payment already exists for this order. Please wait or complete the existing payment.');
        }

        this.logger.warn(`Cancelling stale pending payment ${existingPayment.id} for order ${orderId} (age: ${Math.round(paymentAge / 60000)} minutes)`);
        
        if (existingPayment.transactionId) {
          try {
            await this.stripeService.cancelPaymentIntent(existingPayment.transactionId);
            this.logger.log(`Successfully canceled Stripe payment intent: ${existingPayment.transactionId}`);
          } catch (error) {
            this.logger.error(`Failed to cancel Stripe payment intent ${existingPayment.transactionId}: ${error.message}`);
          }
        }

        await this.prisma.payment.delete({
          where: { id: existingPayment.id },
        });
        this.logger.log(`Deleted stale pending payment ${existingPayment.id}, allowing retry`);
      } else if (existingPayment.status === 'FAILED') {
        this.logger.log(`Deleting failed payment ${existingPayment.id} for order ${orderId}, allowing retry`);
        await this.prisma.payment.delete({
          where: { id: existingPayment.id },
        });
      }
    }

    const serverAmount = order.total;

    if (amount !== serverAmount) {
      this.logger.warn(
        `Payment amount mismatch for order ${orderId}: client sent ${amount}, server calculated ${serverAmount}. Using server amount.`,
      );
    }

    const paymentIntent = await this.stripeService.createPaymentIntent(
      serverAmount,
      currency,
      {
        orderId,
        customerId: order.customerId,
        customerEmail: order.customer.user.email,
      },
    );

    const payment = await this.prisma.payment.create({
      data: {
        orderId,
        amount: serverAmount,
        method: 'CARD',
        status: 'PENDING',
        transactionId: paymentIntent.id,
      },
    });

    this.logger.log(`Payment intent created for order ${orderId}: ${paymentIntent.id}`);

    return {
      paymentId: payment.id,
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
    };
  }

  async handleStripeWebhook(event: Stripe.Event) {
    this.logger.log(`Processing webhook event: ${event.type}`);

    const existingEvent = await this.prisma.webhookEvent.findUnique({
      where: { eventId: event.id },
    });

    if (existingEvent?.processed) {
      this.logger.warn(`Webhook event ${event.id} already processed (idempotency check)`);
      return { received: true, status: 'already_processed' };
    }

    try {
      const result = await this.prisma.$transaction(async (tx) => {
        let webhookRecord = existingEvent;
        
        if (!webhookRecord) {
          try {
            webhookRecord = await tx.webhookEvent.create({
              data: {
                provider: 'stripe',
                eventId: event.id,
                eventType: event.type,
                payload: JSON.stringify(event),
                processed: false,
              },
            });
          } catch (error) {
            if (error.code === 'P2002') {
              const retry = await tx.webhookEvent.findUnique({
                where: { eventId: event.id },
              });
              if (retry?.processed) {
                this.logger.warn(`Webhook event ${event.id} processed by concurrent request`);
                throw new Error('ALREADY_PROCESSED');
              }
              webhookRecord = retry;
            } else {
              throw error;
            }
          }
        }

        if (!webhookRecord) {
          this.logger.error(`Failed to create webhook event record for ${event.id}`);
          throw new Error('Failed to create webhook event record');
        }

        switch (event.type) {
          case 'payment_intent.succeeded':
            await this.handlePaymentIntentSucceeded(event.data.object as Stripe.PaymentIntent, tx);
            break;

          case 'payment_intent.payment_failed':
            await this.handlePaymentIntentFailed(event.data.object as Stripe.PaymentIntent, tx);
            break;

          case 'charge.refunded':
            await this.handleChargeRefunded(event.data.object as Stripe.Charge, tx);
            break;

          default:
            this.logger.log(`Unhandled event type: ${event.type}`);
        }

        await tx.webhookEvent.update({
          where: { id: webhookRecord.id },
          data: {
            processed: true,
            processedAt: new Date(),
          },
        });

        return { received: true, status: 'processed' };
      });

      this.logger.log(`Successfully processed webhook event ${event.id}`);
      return result;
    } catch (error) {
      if (error.message === 'ALREADY_PROCESSED') {
        return { received: true, status: 'already_processed' };
      }
      this.logger.error(`Failed to process webhook event ${event.id}: ${error.message}`, error.stack);
      throw error;
    }
  }

  private async handlePaymentIntentSucceeded(paymentIntent: Stripe.PaymentIntent, tx: any) {
    const payment = await tx.payment.findFirst({
      where: {
        transactionId: paymentIntent.id,
      },
      include: {
        order: true,
      },
    });

    if (!payment) {
      const errorMsg = `CRITICAL: Payment not found for completed payment intent ${paymentIntent.id}. Potential revenue loss!`;
      this.logger.error(errorMsg);
      throw new Error(errorMsg);
    }

    if (payment.status === 'COMPLETED') {
      this.logger.warn(`Payment ${payment.id} already marked as completed`);
      return;
    }

    await tx.payment.update({
      where: { id: payment.id },
      data: {
        status: 'COMPLETED',
      },
    });

    await tx.customer.update({
      where: { id: payment.order.customerId },
      data: {
        loyaltyPoints: {
          increment: Math.floor(payment.amount / 10),
        },
      },
    });

    this.logger.log(`Payment ${payment.id} marked as completed`);
  }

  private async handlePaymentIntentFailed(paymentIntent: Stripe.PaymentIntent, tx: any) {
    const payment = await tx.payment.findFirst({
      where: {
        transactionId: paymentIntent.id,
      },
    });

    if (!payment) {
      const errorMsg = `CRITICAL: Payment not found for failed payment intent ${paymentIntent.id}`;
      this.logger.error(errorMsg);
      throw new Error(errorMsg);
    }

    await tx.payment.update({
      where: { id: payment.id },
      data: {
        status: 'FAILED',
      },
    });

    this.logger.log(`Payment ${payment.id} marked as failed`);
  }

  private async handleChargeRefunded(charge: Stripe.Charge, tx: any) {
    const payment = await tx.payment.findFirst({
      where: {
        transactionId: charge.payment_intent as string,
      },
      include: {
        order: true,
      },
    });

    if (!payment) {
      const errorMsg = `CRITICAL: Payment not found for refunded charge ${charge.id}, payment_intent: ${charge.payment_intent}`;
      this.logger.error(errorMsg);
      throw new Error(errorMsg);
    }

    await tx.payment.update({
      where: { id: payment.id },
      data: {
        status: 'REFUNDED',
      },
    });

    this.logger.log(`Payment ${payment.id} marked as refunded via Stripe webhook`);
  }

  private generateTransactionId(): string {
    return `TXN-${Date.now()}-${Math.random().toString(36).substring(7).toUpperCase()}`;
  }
}
