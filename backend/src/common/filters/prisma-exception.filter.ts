import { ArgumentsHost, Catch, HttpStatus } from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import { Prisma } from '@prisma/client';
import { Response } from 'express';

/**
 * Prisma Exception Filter
 * Handles Prisma-specific errors and converts them to HTTP responses
 */
@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaExceptionFilter extends BaseExceptionFilter {
    catch(exception: Prisma.PrismaClientKnownRequestError, host: ArgumentsHost) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse<Response>();

        switch (exception.code) {
            case 'P2002':
                // Unique constraint violation
                response.status(HttpStatus.CONFLICT).json({
                    success: false,
                    statusCode: HttpStatus.CONFLICT,
                    message: 'Unique constraint violation',
                    error: exception.meta,
                });
                break;
            case 'P2025':
                // Record not found
                response.status(HttpStatus.NOT_FOUND).json({
                    success: false,
                    statusCode: HttpStatus.NOT_FOUND,
                    message: 'Record not found',
                });
                break;
            case 'P2003':
                // Foreign key constraint failed
                response.status(HttpStatus.BAD_REQUEST).json({
                    success: false,
                    statusCode: HttpStatus.BAD_REQUEST,
                    message: 'Foreign key constraint failed',
                });
                break;
            default:
                // Default to base exception filter
                super.catch(exception, host);
                break;
        }
    }
}
