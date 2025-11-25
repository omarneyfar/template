import { SetMetadata } from '@nestjs/common';

/**
 * Decorator to specify required permissions for a route
 * Usage: @Permissions('users:read', 'users:write')
 */
export const PERMISSIONS_KEY = 'permissions';
export const Permissions = (...permissions: string[]) => SetMetadata(PERMISSIONS_KEY, permissions);
