import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD, APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { ThrottlerStorageRedisService } from '@nest-lab/throttler-storage-redis';
import Redis from 'ioredis';
import { configValidationSchema } from './config/config.schema';
import { PrismaModule } from './prisma/prisma.module';
import { LoggerModule } from './logger/logger.module';
import { HealthModule } from './health/health.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { PaymentsModule } from './payments/payments.module';
import { StorageModule } from './storage/storage.module';
import { NotificationsModule } from './notifications/notifications.module';
import { AdminModule } from './admin/admin.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { AuditModule } from './audit/audit.module';
import { QueueModule } from './queue/queue.module';
import { CacheConfigModule } from './cache/cache.module';
import { JwtAuthGuard } from './common/guards/auth.guard';
import { RolesGuard } from './common/guards/roles.guard';
import { DevKeyGuard } from './common/guards/dev-key.guard';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';
import { AuditInterceptor } from './common/interceptors/audit.interceptor';
import { CorrelationIdMiddleware } from './common/middleware/correlation-id.middleware';
import { TimeoutMiddleware } from './common/middleware/timeout.middleware';
import { WebSocketModule } from './websocket/websocket.module';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            validationSchema: configValidationSchema,
            validationOptions: {
                allowUnknown: true,
                abortEarly: false,
            },
        }),
        ThrottlerModule.forRootAsync({
            inject: [ConfigService],
            useFactory: (configService: ConfigService) => {
                const redisHost = configService.get('REDIS_HOST');
                const redisPort = configService.get('REDIS_PORT');

                const storage = redisHost && redisPort
                    ? new ThrottlerStorageRedisService(
                        new Redis({
                            host: redisHost,
                            port: parseInt(redisPort, 10),
                            password: configService.get('REDIS_PASSWORD'),
                        })
                    )
                    : undefined;

                return {
                    throttlers: [
                        {
                            ttl: 60000,
                            limit: 100,
                        },
                        {
                            ttl: 60000,
                            limit: 20,
                            name: 'auth',
                        },
                        {
                            ttl: 60000,
                            limit: 10,
                            name: 'payment',
                        },
                        {
                            ttl: 60000,
                            limit: 5,
                            name: 'sensitive',
                        },
                    ],
                    storage,
                };
            },
        }),
        LoggerModule,
        HealthModule,
        CacheConfigModule,
        QueueModule.forRoot(),
        PrismaModule,
        AuthModule,
        UsersModule,
        PaymentsModule,
        StorageModule,
        NotificationsModule,
        WebSocketModule,
        AdminModule,
        AnalyticsModule,
        AuditModule,
    ],
    providers: [
        {
            provide: APP_GUARD,
            useClass: ThrottlerGuard,
        },
        {
            provide: APP_GUARD,
            useClass: JwtAuthGuard,
        },
        {
            provide: APP_GUARD,
            useClass: RolesGuard,
        },
        {
            provide: APP_GUARD,
            useClass: DevKeyGuard,
        },
        {
            provide: APP_FILTER,
            useClass: AllExceptionsFilter,
        },
        {
            provide: APP_INTERCEPTOR,
            useClass: ResponseInterceptor,
        },
        {
            provide: APP_INTERCEPTOR,
            useClass: AuditInterceptor,
        },
        TimeoutMiddleware,
    ],
})
export class AppModule implements NestModule {
    configure(consumer: MiddlewareConsumer) {
        consumer
            .apply(CorrelationIdMiddleware, TimeoutMiddleware)
            .forRoutes('*');
    }
}
