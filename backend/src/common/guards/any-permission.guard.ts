import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { REQUIRE_ANY_PERMISSION_KEY } from '../decorators/auth.decorators';

/**
 * AnyPermissionGuard
 * Validates that the authenticated user has AT LEAST ONE of the required permissions (OR logic)
 * 
 * Usage:
 * @UseGuards(JwtAuthGuard, AnyPermissionGuard)
 * @RequireAnyPermission('ADMISSION_FOLLOWUP_UPDATE', 'ADMISSION_FOLLOWUP_CLOSE')
 * 
 * This guard checks if the user has ANY of the permissions specified in @RequireAnyPermission
 */
@Injectable()
export class AnyPermissionGuard implements CanActivate {
    constructor(private reflector: Reflector) { }

    canActivate(context: ExecutionContext): boolean {
        const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
            REQUIRE_ANY_PERMISSION_KEY,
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

        // Check if user has AT LEAST ONE required permission (OR logic)
        const hasAnyPermission = requiredPermissions.some((permission) =>
            user.permissions.includes(permission),
        );

        if (!hasAnyPermission) {
            throw new ForbiddenException(
                `Missing required permissions. Need at least one of: ${requiredPermissions.join(', ')}`,
            );
        }

        return true;
    }
}
