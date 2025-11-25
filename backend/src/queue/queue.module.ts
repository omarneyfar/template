import { Module, DynamicModule, Global } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { ConfigService } from '@nestjs/config';

@Global()
@Module({})
export class QueueModule {
    static forRoot(): DynamicModule {
        return {
            module: QueueModule,
            imports: [
                BullModule.forRootAsync({
                    inject: [ConfigService],
                    useFactory: (configService: ConfigService) => ({
                        connection: {
                            host: configService.get<string>('REDIS_HOST', 'localhost'),
                            port: configService.get<number>('REDIS_PORT', 6379),
                            password: configService.get<string>('REDIS_PASSWORD'),
                        },
                    }),
                }),
            ],
            exports: [BullModule],
        };
    }
}
