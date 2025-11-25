import {
    ExceptionFilter,
    Catch,
    ArgumentsHost,
    HttpException,
    HttpStatus,
    Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { Prisma } from '@prisma/client';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
    private readonly logger = new Logger(AllExceptionsFilter.name);

    catch(exception: unknown, host: ArgumentsHost) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse<Response>();
        const request = ctx.getRequest<Request>();

        let status = HttpStatus.INTERNAL_SERVER_ERROR;
        let message = 'Internal server error';
        let errorDetails: any = {};

        if (exception instanceof HttpException) {
            status = exception.getStatus();
            const exceptionResponse = exception.getResponse();
            message =
                typeof exceptionResponse === 'string'
                    ? exceptionResponse
                    : (exceptionResponse as any).message || exception.message;
            errorDetails =
                typeof exceptionResponse === 'object' ? exceptionResponse : {};
        } else if (exception instanceof Prisma.PrismaClientKnownRequestError) {
            switch (exception.code) {
                case 'P2002':
                    status = HttpStatus.CONFLICT;
                    message = `Unique constraint failed on ${exception.meta?.target}`;
                    break;
                case 'P2025':
                    status = HttpStatus.NOT_FOUND;
                    message = 'Record not found';
                    break;
                case 'P2003':
                    status = HttpStatus.BAD_REQUEST;
                    message = 'Foreign key constraint failed';
                    break;
                case 'P2021':
                    status = HttpStatus.INTERNAL_SERVER_ERROR;
                    message = 'Table does not exist';
                    break;
                case 'P2022':
                    status = HttpStatus.INTERNAL_SERVER_ERROR;
                    message = 'Column does not exist';
                    break;
                default:
                    status = HttpStatus.INTERNAL_SERVER_ERROR;
                    message = 'Database operation failed';
            }
            errorDetails = {
                prismaCode: exception.code,
                target: exception.meta?.target,
            };
        } else if (exception instanceof Prisma.PrismaClientValidationError) {
            status = HttpStatus.BAD_REQUEST;
            message = 'Validation error';
            errorDetails = {
                validationError: exception.message,
            };
        } else if (exception instanceof Error) {
            message = exception.message;
            errorDetails = {
                error: exception.name,
            };
        }

        // Log the full exception for debugging
        this.logger.error(
            `${request.method} ${request.url}`,
            exception instanceof Error ? exception.stack : exception,
        );

        const errorResponse = {
            success: false,
            statusCode: status,
            timestamp: new Date().toISOString(),
            path: request.url,
            method: request.method,
            message,
            ...(process.env.NODE_ENV === 'development' && errorDetails),
            correlationId: request.headers['x-correlation-id'],
        };

        response.status(status).json(errorResponse);
    }
}
