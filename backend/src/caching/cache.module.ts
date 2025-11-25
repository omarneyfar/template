import { Module } from '@nestjs/common';
import { CacheModule } from '@nestjs/cache-manager';
import * as redisStore from 'cache-manager-redis-store';

@Module({
    imports: [
        CacheModule.register({
            isGlobal: true,
            store: redisStore as any,
            host: process.env.REDIS_HOST || 'localhost',
            port: parseInt(process.env.REDIS_PORT || '6379', 10),
            password: process.env.REDIS_PASSWORD,
            ttl: parseInt(process.env.CACHE_TTL || '3600', 10),
            max: parseInt(process.env.CACHE_MAX_ITEMS || '100', 10),
        }),
    ],
})
export class CacheConfigModule { }
