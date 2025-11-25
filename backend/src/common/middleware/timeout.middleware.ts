import { Injectable, NestMiddleware, RequestTimeoutException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class TimeoutMiddleware implements NestMiddleware {
    constructor(private configService: ConfigService) { }

    use(req: Request, res: Response, next: NextFunction) {
        const timeout = this.configService.get<number>('REQUEST_TIMEOUT', 30000);

        const timer = setTimeout(() => {
            if (!res.headersSent) {
                throw new RequestTimeoutException('Request timeout');
            }
        }, timeout);

        res.on('finish', () => clearTimeout(timer));
        res.on('close', () => clearTimeout(timer));

        next();
    }
}
