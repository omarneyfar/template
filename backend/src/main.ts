import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import helmet from 'helmet';
import { AppModule } from './app.module';

async function bootstrap() {
    const app = await NestFactory.create(AppModule, {
        rawBody: true,
    });

    const logger = app.get(WINSTON_MODULE_NEST_PROVIDER);
    app.useLogger(logger);

    app.use(helmet());

    // API Versioning - Add global prefix
    app.setGlobalPrefix('v1');

    const configService = app.get(ConfigService);

    // Request timeout
    app.use((req, res, next) => {
        const timeout = configService.get<number>('REQUEST_TIMEOUT', 30000);
        res.setTimeout(timeout, () => {
            res.status(408).json({
                statusCode: 408,
                message: 'Request Timeout',
                timestamp: new Date().toISOString(),
            });
        });
        next();
    });

    const allowedOrigins = configService.get<string>('CORS_ALLOWED_ORIGINS', 'http://localhost:3000').split(',');
    app.enableCors({
        origin: allowedOrigins,
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization', 'X-Correlation-Id', 'X-Dev-Key'],
    });

    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,
            transform: true,
            forbidNonWhitelisted: true,
        }),
    );

    const config = new DocumentBuilder()
        .setTitle('Universal NestJS API')
        .setDescription('API documentation for universal backend template')
        .setVersion('1.0')
        .addBearerAuth()
        .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/v1', app, document);

    const port = configService.get<number>('PORT', 5000);
    await app.listen(port, '0.0.0.0');

    logger.log(`Application is running on: http://localhost:${port}`, 'Bootstrap');
    logger.log(`API available at: http://localhost:${port}/v1`, 'Bootstrap');
    logger.log(`Swagger documentation available at: http://localhost:${port}/api/v1`, 'Bootstrap');
}

bootstrap();
