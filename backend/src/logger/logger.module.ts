import { Module } from '@nestjs/common';
import { WinstonModule } from 'nest-winston';
import * as winston from 'winston';
import 'winston-daily-rotate-file';
import { ConfigService } from '@nestjs/config';

const textFormat = winston.format.printf(({ timestamp, level, message, context, correlationId, userId, route, ...metadata }) => {
    let msg = `${timestamp} [${level}]`;
    if (correlationId) msg += ` [${correlationId}]`;
    if (userId) msg += ` [User: ${userId}]`;
    if (context) msg += ` [${context}]`;
    if (route) msg += ` [${route}]`;
    msg += `: ${message}`;

    const metaStr = Object.keys(metadata).length > 0 ? JSON.stringify(metadata) : '';
    if (metaStr) msg += ` ${metaStr}`;

    return msg;
});

const jsonFormat = winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json(),
);

@Module({
    imports: [
        WinstonModule.forRootAsync({
            inject: [ConfigService],
            useFactory: (configService: ConfigService) => {
                const logDir = configService.get<string>('LOG_DIR', './logs');
                const logLevel = configService.get<string>('LOG_LEVEL', 'info');
                const nodeEnv = configService.get<string>('NODE_ENV', 'development');
                const logFormatType = nodeEnv === 'production'
                    ? 'json'
                    : configService.get<string>('LOG_FORMAT', 'text');

                const baseFormat = logFormatType === 'json'
                    ? jsonFormat
                    : winston.format.combine(
                        winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
                        winston.format.errors({ stack: true }),
                        winston.format.splat(),
                        textFormat
                    );

                const transports: winston.transport[] = [
                    new winston.transports.Console({
                        format: logFormatType === 'json'
                            ? jsonFormat
                            : winston.format.combine(
                                winston.format.colorize(),
                                textFormat
                            ),
                    }),
                    new winston.transports.DailyRotateFile({
                        filename: `${logDir}/combined-%DATE%.log`,
                        datePattern: 'YYYY-MM-DD',
                        zippedArchive: true,
                        maxSize: '20m',
                        maxFiles: '14d',
                        level: 'info',
                    }),
                    new winston.transports.DailyRotateFile({
                        filename: `${logDir}/error-%DATE%.log`,
                        datePattern: 'YYYY-MM-DD',
                        zippedArchive: true,
                        maxSize: '20m',
                        maxFiles: '30d',
                        level: 'error',
                    }),
                ];

                return {
                    level: logLevel,
                    format: baseFormat,
                    transports,
                };
            },
        }),
    ],
    exports: [WinstonModule],
})
export class LoggerModule { }
