import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class DebugService {
  private readonly logger = new Logger(DebugService.name);

  constructor(private prisma: PrismaService) { }

  async getAuditLogs(limit: number, offset: number) {
    const logs = await this.prisma.auditLog.findMany({
      take: limit,
      skip: offset,
      orderBy: { timestamp: 'desc' },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            role: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    return {
      total: await this.prisma.auditLog.count(),
      logs,
    };
  }

  async getQueueJobsStatus() {
    return {
      message: 'Queue job monitoring requires BullMQ Board or custom implementation',
      note: 'This would show pending, active, completed, and failed jobs from BullMQ',
    };
  }

  async getWebhookEvents(limit: number) {
    return {
      message: 'Webhook events would be logged and retrieved here',
      note: 'Implement webhook event logging in your payment/notification services',
      example: [],
    };
  }

  async getSystemHealth() {
    const userCount = await this.prisma.user.count();

    return {
      database: {
        connected: true,
        users: userCount,
      },
      memory: {
        used: process.memoryUsage().heapUsed / 1024 / 1024,
        total: process.memoryUsage().heapTotal / 1024 / 1024,
        rss: process.memoryUsage().rss / 1024 / 1024,
      },
      uptime: process.uptime(),
    };
  }
}
