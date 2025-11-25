import { Module } from '@nestjs/common';
import { TerminusModule } from '@nestjs/terminus';
import { HealthController } from './health.controller';
import { RedisHealthIndicator } from './indicators/redis.health';
import { BullMQHealthIndicator } from './indicators/bullmq.health';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
    imports: [TerminusModule, PrismaModule],
    controllers: [HealthController],
    providers: [RedisHealthIndicator, BullMQHealthIndicator],
})
export class HealthModule { }
