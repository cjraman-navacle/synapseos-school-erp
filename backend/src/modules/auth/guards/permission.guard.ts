import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { SetMetadata } from '@nestjs/common';

export const PERMISSIONS_KEY = 'permissions';
export const Permissions = (...permissions: string[]) => SetMetadata(PERMISSIONS_KEY, permissions);

/**
 * Permission Guard
 * Checks if the authenticated user has the required permissions
 * 
 * Usage:
 * @UseGuards(JwtAuthGuard, PermissionGuard)
 * @Permissions('user.create', 'user.update')
 * @Post()
 * create(@Body() dto: CreateDto) { ... }
 */
@Injectable()
export class PermissionGuard implements CanActivate {
    constructor(private reflector: Reflector) { }

    canActivate(context: ExecutionContext): boolean {
        const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
            PERMISSIONS_KEY,
            [context.getHandler(), context.getClass()],
        );

        if (!requiredPermissions || requiredPermissions.length === 0) {
            return true;
        }

        const request = context.switchToHttp().getRequest();
        const user = request.user;

        if (!user || !user.permissions) {
            return false;
        }

        // Check if user has at least one of the required permissions
        return requiredPermissions.some((permission) =>
            user.permissions.includes(permission),
        );
    }
}
