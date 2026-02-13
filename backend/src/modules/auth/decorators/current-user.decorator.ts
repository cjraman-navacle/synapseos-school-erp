import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/**
 * Current User Decorator
 * Extracts the authenticated user from the request object
 * Includes full authorization data (roles, permissions, menu permissions)
 * 
 * Usage:
 * @Get()
 * findAll(@CurrentUser() user: AuthenticatedUser) {
 *   console.log(user.roles);
 *   console.log(user.permissions);
 * }
 */
export const CurrentUser = createParamDecorator(
    (data: unknown, ctx: ExecutionContext) => {
        const request = ctx.switchToHttp().getRequest();
        return request.user;
    },
);

/**
 * Interface for the authenticated user object
 * Available via @CurrentUser() decorator
 */
export interface AuthenticatedUser {
    tenantId: string;
    userId: string;
    email: string;
    branchId: string | null;
    roles: {
        roleId: string;
        roleName: string;
    }[];
    permissions: string[];
    menuPermissions: {
        menuId: string;
        menuCode: string;
        canView: boolean;
        canCreate: boolean;
        canEdit: boolean;
        canDelete: boolean;
    }[];
}
