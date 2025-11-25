import { Controller, Get } from '@nestjs/common';
import {
    HealthCheckService,
    HealthCheck,
    PrismaHealthIndicator,
    HealthCheckResult,
} from '@nestjs/terminus';
import { PrismaService } from '../database/prisma.service';
import { Public } from '../common/decorators/public.decorator';
import { RedisHealthIndicator } from './indicators/redis.health';
import { BullMQHealthIndicator } from './indicators/bullmq.health';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('Health')
@Controller('health')
export class HealthController {
    constructor(
        private health: HealthCheckService,
        private prismaHealth: PrismaHealthIndicator,
        private prisma: PrismaService,
        private redisHealth: RedisHealthIndicator,
        private bullmqHealth: BullMQHealthIndicator,
    ) { }

    @Get()
    @Public()
    @HealthCheck()
    @ApiOperation({ summary: 'Health check endpoint' })
    check(): Promise<HealthCheckResult> {
        return this.health.check([
            () => this.prismaHealth.pingCheck('database', this.prisma, { timeout: 5000 }),
            () => this.redisHealth.isHealthy('redis'),
            () => this.bullmqHealth.isHealthy('bullmq'),
        ]);
    }
}
