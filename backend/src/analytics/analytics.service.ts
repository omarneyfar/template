import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AnalyticsService {
  constructor(private prisma: PrismaService) { }

  async trackEvent(entityType: string, entityId: string, metric: string, value: number, metadata?: any) {
    return this.prisma.analyticsEvent.create({
      data: {
        eventName: metric,
        eventData: {
          entityType,
          entityId,
          value,
          ...metadata,
        },
        userId: entityId,
      },
    });
  }


}
