import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/**
 * Authenticated User Interface
 * Represents the user object available in request after JWT authentication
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

/**
 * @CurrentUser() Decorator
 * Extracts the entire authenticated user object from the request
 * 
 * @example
 * ```typescript
 * @Get('profile')
 * getProfile(@CurrentUser() user: AuthenticatedUser) {
 *   return { userId: user.userId, email: user.email };
 * }
 * ```
 */
export const CurrentUser = createParamDecorator(
    (data: unknown, ctx: ExecutionContext): AuthenticatedUser => {
        const request = ctx.switchToHttp().getRequest();
        return request.user;
    },
);

/**
 * @TenantId() Decorator
 * Extracts the tenant ID from the authenticated user
 * 
 * @example
 * ```typescript
 * @Get('data')
 * getData(@TenantId() tenantId: string) {
 *   return this.service.findByTenant(tenantId);
 * }
 * ```
 */
export const TenantId = createParamDecorator(
    (data: unknown, ctx: ExecutionContext): string => {
        const request = ctx.switchToHttp().getRequest();
        return request.user?.tenantId;
    },
);

/**
 * @BranchId() Decorator
 * Extracts the branch ID from the authenticated user
 * 
 * @example
 * ```typescript
 * @Get('branch-data')
 * getBranchData(@BranchId() branchId: string | null) {
 *   if (!branchId) throw new BadRequestException('No branch assigned');
 *   return this.service.findByBranch(branchId);
 * }
 * ```
 */
export const BranchId = createParamDecorator(
    (data: unknown, ctx: ExecutionContext): string | null => {
        const request = ctx.switchToHttp().getRequest();
        return request.user?.branchId;
    },
);

/**
 * @UserId() Decorator
 * Extracts the user ID from the authenticated user
 * 
 * @example
 * ```typescript
 * @Get('my-data')
 * getMyData(@UserId() userId: string) {
 *   return this.service.findByUserId(userId);
 * }
 * ```
 */
export const UserId = createParamDecorator(
    (data: unknown, ctx: ExecutionContext): string => {
        const request = ctx.switchToHttp().getRequest();
        return request.user?.userId;
    },
);

/**
 * @UserPermissions() Decorator
 * Extracts the permissions array from the authenticated user
 * 
 * @example
 * ```typescript
 * @Get('check-access')
 * checkAccess(@UserPermissions() permissions: string[]) {
 *   return { canCreate: permissions.includes('USER_MANAGEMENT_CREATE') };
 * }
 * ```
 */
export const UserPermissions = createParamDecorator(
    (data: unknown, ctx: ExecutionContext): string[] => {
        const request = ctx.switchToHttp().getRequest();
        return request.user?.permissions || [];
    },
);

/**
 * @UserMenuPermissions() Decorator
 * Extracts the menu permissions array from the authenticated user
 * 
 * @example
 * ```typescript
 * @Get('accessible-menus')
 * getAccessibleMenus(@UserMenuPermissions() menuPermissions: any[]) {
 *   return menuPermissions.filter(m => m.canView);
 * }
 * ```
 */
export const UserMenuPermissions = createParamDecorator(
    (data: unknown, ctx: ExecutionContext): AuthenticatedUser['menuPermissions'] => {
        const request = ctx.switchToHttp().getRequest();
        return request.user?.menuPermissions || [];
    },
);

/**
 * @UserRoles() Decorator
 * Extracts the roles array from the authenticated user
 * 
 * @example
 * ```typescript
 * @Get('role-check')
 * checkRoles(@UserRoles() roles: { roleId: string; roleName: string }[]) {
 *   const isAdmin = roles.some(r => r.roleName === 'Admin');
 *   return { isAdmin };
 * }
 * ```
 */
export const UserRoles = createParamDecorator(
    (data: unknown, ctx: ExecutionContext): AuthenticatedUser['roles'] => {
        const request = ctx.switchToHttp().getRequest();
        return request.user?.roles || [];
    },
);

/**
 * @UserEmail() Decorator
 * Extracts the email from the authenticated user
 * 
 * @example
 * ```typescript
 * @Post('action')
 * performAction(@UserEmail() email: string) {
 *   this.auditService.log('Action performed by: ' + email);
 * }
 * ```
 */
export const UserEmail = createParamDecorator(
    (data: unknown, ctx: ExecutionContext): string => {
        const request = ctx.switchToHttp().getRequest();
        return request.user?.email;
    },
);
