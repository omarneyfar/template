import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AnalyticsService {
  constructor(private prisma: PrismaService) { }

  async trackEvent(entityType: string, entityId: string, metric: string, value: number, metadata?: any) {
    return this.prisma.analytics.create({
      data: {
        entityType,
        entityId,
        metric,
        value,
        metadata: metadata ? JSON.stringify(metadata) : null,
      },
    });
  }


}
