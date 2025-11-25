import { Controller, Get, Post, Put, Body, Param, Headers, RawBodyRequest, Req, BadRequestException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiExcludeEndpoint } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { PaymentsService } from './payments.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { CreatePaymentIntentDto } from './dto/create-payment-intent.dto';
import { Roles } from '../common/decorators/roles.decorator';
import { Public } from '../common/decorators/public.decorator';
import { UserRole } from '@prisma/client';
import { StripeService } from './stripe.service';
import { Request } from 'express';

@ApiTags('Payments')
@ApiBearerAuth()
@Controller('payments')
export class PaymentsController {
  constructor(
    private paymentsService: PaymentsService,
    private stripeService: StripeService,
  ) {}

  @Post()
  @Throttle({ payment: { limit: 10, ttl: 60000 } })
  @Roles(UserRole.CUSTOMER)
  @ApiOperation({ summary: 'Create payment for order' })
  @ApiResponse({ status: 201, description: 'Payment created successfully' })
  @ApiResponse({ status: 429, description: 'Too many payment attempts' })
  create(@Body() createPaymentDto: CreatePaymentDto) {
    return this.paymentsService.create(createPaymentDto);
  }

  @Get('order/:orderId')
  @Roles(UserRole.CUSTOMER, UserRole.MERCHANT, UserRole.ADMIN)
  @ApiOperation({ summary: 'Get payment by order ID' })
  @ApiResponse({ status: 200, description: 'Payment retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Payment not found' })
  findByOrder(@Param('orderId') orderId: string) {
    return this.paymentsService.findByOrder(orderId);
  }

  @Put(':id/status')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Update payment status' })
  @ApiResponse({ status: 200, description: 'Payment status updated successfully' })
  updateStatus(@Param('id') id: string, @Body('status') status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED') {
    return this.paymentsService.updateStatus(id, status);
  }

  @Put(':id/refund')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Refund payment' })
  @ApiResponse({ status: 200, description: 'Payment refunded successfully' })
  refund(@Param('id') id: string) {
    return this.paymentsService.refund(id);
  }

  @Post('create-intent')
  @Throttle({ payment: { limit: 10, ttl: 60000 } })
  @Roles(UserRole.CUSTOMER)
  @ApiOperation({ summary: 'Create Stripe payment intent for card payment' })
  @ApiResponse({ status: 201, description: 'Payment intent created successfully' })
  @ApiResponse({ status: 400, description: 'Bad request - invalid order or payment exists' })
  @ApiResponse({ status: 404, description: 'Order not found' })
  @ApiResponse({ status: 429, description: 'Too many payment attempts' })
  createPaymentIntent(@Body() createPaymentIntentDto: CreatePaymentIntentDto) {
    const { orderId, amount, currency } = createPaymentIntentDto;
    return this.paymentsService.createStripePaymentIntent(orderId, amount, currency);
  }

  @Public()
  @Post('webhook')
  @ApiExcludeEndpoint()
  async handleWebhook(
    @Headers('stripe-signature') signature: string,
    @Req() req: RawBodyRequest<Request>,
  ) {
    if (!signature) {
      throw new BadRequestException('Missing stripe-signature header');
    }

    const rawBody = req.rawBody;
    if (!rawBody || !Buffer.isBuffer(rawBody)) {
      throw new BadRequestException('Invalid raw body format for webhook verification. Ensure rawBody middleware is configured.');
    }

    const event = this.stripeService.constructWebhookEvent(rawBody, signature);
    return this.paymentsService.handleStripeWebhook(event);
  }
}
