import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { REQUIRE_PERMISSIONS_KEY } from '../decorators/auth.decorators';

/**
 * PermissionsGuard
 * Validates that the authenticated user has ALL required permissions (AND logic)
 * 
 * Usage:
 * @UseGuards(JwtAuthGuard, PermissionsGuard)
 * @RequirePermissions('ADMISSION_ENQUIRY_CREATE', 'ADMISSION_ENQUIRY_UPDATE')
 * 
 * This guard checks if the user has ALL the permissions specified in @RequirePermissions
 */
@Injectable()
export class PermissionsGuard implements CanActivate {
    constructor(private reflector: Reflector) { }

    canActivate(context: ExecutionContext): boolean {
        const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
            REQUIRE_PERMISSIONS_KEY,
            [context.getHandler(), context.getClass()],
        );

        // If no permissions are required, allow access
        if (!requiredPermissions || requiredPermissions.length === 0) {
            return true;
        }

        const request = context.switchToHttp().getRequest();
        const user = request.user;

        if (!user || !user.permissions) {
            throw new ForbiddenException('User not authenticated or permissions not found');
        }

        // Check if user has ALL required permissions (AND logic)
        const hasAllPermissions = requiredPermissions.every((permission) =>
            user.permissions.includes(permission),
        );

        if (!hasAllPermissions) {
            const missingPermissions = requiredPermissions.filter(
                (permission) => !user.permissions.includes(permission),
            );
            throw new ForbiddenException(
                `Missing required permissions: ${missingPermissions.join(', ')}`,
            );
        }

        return true;
    }
}
