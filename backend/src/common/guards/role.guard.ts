import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { REQUIRE_ROLE_KEY } from '../decorators/auth.decorators';

/**
 * RoleGuard
 * Validates that the authenticated user has at least one of the required roles
 * 
 * Usage:
 * @UseGuards(JwtAuthGuard, RoleGuard)
 * @RequireRole('COUNSELLOR', 'TEACHER')
 * 
 * This guard checks if the user has ANY of the roles specified in @RequireRole
 */
@Injectable()
export class RoleGuard implements CanActivate {
    constructor(private reflector: Reflector) { }

    canActivate(context: ExecutionContext): boolean {
        const requiredRoles = this.reflector.getAllAndOverride<string[]>(
            REQUIRE_ROLE_KEY,
            [context.getHandler(), context.getClass()],
        );

        // If no roles are required, allow access
        if (!requiredRoles || requiredRoles.length === 0) {
            return true;
        }

        const request = context.switchToHttp().getRequest();
        const user = request.user;

        if (!user || !user.roles) {
            throw new ForbiddenException('User not authenticated or roles not found');
        }

        // Check if user has at least one of the required roles
        const hasRequiredRole = requiredRoles.some((requiredRole) =>
            user.roles.some((userRole: { roleId: string; roleName: string }) =>
                userRole.roleName.toUpperCase() === requiredRole.toUpperCase(),
            ),
        );

        if (!hasRequiredRole) {
            const userRoleNames = user.roles.map((r: any) => r.roleName).join(', ');
            throw new ForbiddenException(
                `Access denied. Required roles: ${requiredRoles.join(', ')}. User roles: ${userRoleNames}`,
            );
        }

        return true;
    }
}
