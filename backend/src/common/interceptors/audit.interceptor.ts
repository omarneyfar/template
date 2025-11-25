import {
    Injectable,
    NestInterceptor,
    ExecutionContext,
    CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable()
export class AuditInterceptor implements NestInterceptor {
    intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
        const request = context.switchToHttp().getRequest();
        const { method, url, user, ip, headers } = request;
        const userAgent = headers['user-agent'];
        const correlationId = headers['x-correlation-id'];

        return next.handle().pipe(
            tap(() => {
                // Only log non-GET requests from authenticated users
                if (user && method !== 'GET') {
                    const auditLog = {
                        userId: user.id,
                        email: user.email,
                        action: method,
                        endpoint: url,
                        ipAddress: ip,
                        userAgent,
                        correlationId,
                        timestamp: new Date().toISOString(),
                    };

                    // TODO: Save to database via AuditService
                    console.log('[AUDIT]', JSON.stringify(auditLog));
                }
            }),
        );
    }
}
