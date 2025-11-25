import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { IS_DEV_KEY } from '../decorators/dev-key.decorator';

@Injectable()
export class DevKeyGuard implements CanActivate {
    constructor(
        private reflector: Reflector,
        private configService: ConfigService,
    ) { }

    canActivate(context: ExecutionContext): boolean {
        const isDevKeyRequired = this.reflector.getAllAndOverride<boolean>(
            IS_DEV_KEY,
            [context.getHandler(), context.getClass()],
        );

        if (!isDevKeyRequired) {
            return true;
        }

        const devOpsEnabled = this.configService.get<boolean>('DEV_OPS_ENABLED');
        if (!devOpsEnabled) {
            return true;
        }

        const request = context.switchToHttp().getRequest();
        const devKey = request.headers['x-dev-key'];
        const expectedDevKey = this.configService.get<string>('X_DEV_KEY');

        if (!devKey || devKey !== expectedDevKey) {
            throw new UnauthorizedException('Invalid or missing dev key');
        }

        return true;
    }
}
