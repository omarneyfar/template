import { Module, Global } from '@nestjs/common';
import { CacheModule } from '@nestjs/cache-manager';
import { ConfigService } from '@nestjs/config';
import { redisStore } from 'cache-manager-redis-store';

@Global()
@Module({
    imports: [
        CacheModule.registerAsync({
            isGlobal: true,
            inject: [ConfigService],
            useFactory: async (configService: ConfigService) => {
                const redisHost = configService.get<string>('REDIS_HOST');
                const redisPort = configService.get<number>('REDIS_PORT');
                const redisPassword = configService.get<string>('REDIS_PASSWORD');

                if (!redisHost || !redisPort) {
                    return {
                        ttl: 300,
                    };
                }

                return {
                    store: redisStore as any,
                    host: redisHost,
                    port: redisPort,
                    password: redisPassword,
                    ttl: 300,
                };
            },
        }),
    ],
    exports: [CacheModule],
})
export class CacheConfigModule { }
