import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
    private readonly logger = new Logger(PrismaService.name);

    constructor(private configService: ConfigService) {
        super({
            datasources: {
                db: {
                    url: configService.get<string>('DATABASE_URL'),
                },
            },
            log: [
                { emit: 'event', level: 'query' },
                { emit: 'event', level: 'error' },
                { emit: 'event', level: 'info' },
                { emit: 'event', level: 'warn' },
            ],
        });

        // Log slow queries in development
        if (this.configService.get<string>('NODE_ENV') === 'development') {
            this.$on('query' as never, (e: any) => {
                if (e.duration > 1000) {
                    this.logger.warn(`Slow query detected: ${e.duration}ms - ${e.query}`);
                }
            });
        }
    }

    async onModuleInit() {
        try {
            await this.$connect();
            this.logger.log('Database connected successfully');
        } catch (error) {
            this.logger.error('Failed to connect to database', error);
            throw error;
        }
    }

    async onModuleDestroy() {
        await this.$disconnect();
        this.logger.log('Database disconnected');
    }

    /**
     * Clean database (useful for testing)
     * WARNING: This will delete all data!
     */
    async cleanDatabase() {
        if (this.configService.get<string>('NODE_ENV') === 'production') {
            throw new Error('Cannot clean database in production!');
        }

        const models = Reflect.ownKeys(this).filter((key) => key[0] !== '_');

        return Promise.all(
            models.map((modelKey) => {
                const model = this[modelKey as keyof this];
                if (model && typeof model === 'object' && 'deleteMany' in model) {
                    return (model as any).deleteMany();
                }
            }),
        );
    }
}
