import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionGuard, Permissions } from '../auth/guards/permission.guard';
import { CurrentUser, AuthenticatedUser } from '../auth/decorators/current-user.decorator';

/**
 * Example Controller demonstrating JWT authorization usage
 * This shows how to use the CurrentUser decorator and Permission guards
 */
@ApiTags('Example - Authorization')
@Controller('example')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ExampleAuthController {
    /**
     * Example 1: Get current user's authorization data
     */
    @Get('me')
    @ApiOperation({ summary: 'Get current user authorization data' })
    getCurrentUser(@CurrentUser() user: AuthenticatedUser) {
        return {
            userId: user.userId,
            tenantId: user.tenantId,
            branchId: user.branchId,
            email: user.email,
            roles: user.roles,
            permissions: user.permissions,
            menuPermissions: user.menuPermissions,
        };
    }

    /**
     * Example 2: Check if user has specific permission
     */
    @Get('check-permission')
    @ApiOperation({ summary: 'Check if user has a specific permission' })
    checkPermission(@CurrentUser() user: AuthenticatedUser) {
        return {
            hasUserCreate: user.permissions.includes('USER_MANAGEMENT_CREATE'),
            hasUserRead: user.permissions.includes('USER_MANAGEMENT_READ'),
            hasUserUpdate: user.permissions.includes('USER_MANAGEMENT_UPDATE'),
            hasUserDelete: user.permissions.includes('USER_MANAGEMENT_DELETE'),
        };
    }

    /**
     * Example 3: Protected endpoint with permission guard
     * Only users with 'USER_MANAGEMENT_CREATE' permission can access
     */
    @Post('protected')
    @UseGuards(PermissionGuard)
    @Permissions('USER_MANAGEMENT_CREATE')
    @ApiOperation({ summary: 'Protected endpoint - requires USER_MANAGEMENT_CREATE permission' })
    protectedEndpoint(@CurrentUser() user: AuthenticatedUser, @Body() data: any) {
        return {
            message: 'Access granted! You have USER_MANAGEMENT_CREATE permission',
            user: {
                userId: user.userId,
                email: user.email,
            },
            data,
        };
    }

    /**
     * Example 4: Get user's accessible menus
     */
    @Get('menus')
    @ApiOperation({ summary: 'Get menus accessible to current user' })
    getAccessibleMenus(@CurrentUser() user: AuthenticatedUser) {
        return {
            totalMenus: user.menuPermissions.length,
            menus: user.menuPermissions.map((menu) => ({
                menuCode: menu.menuCode,
                menuId: menu.menuId,
                permissions: {
                    canView: menu.canView,
                    canCreate: menu.canCreate,
                    canEdit: menu.canEdit,
                    canDelete: menu.canDelete,
                },
            })),
        };
    }

    /**
     * Example 5: Get user's roles
     */
    @Get('roles')
    @ApiOperation({ summary: 'Get current user roles' })
    getUserRoles(@CurrentUser() user: AuthenticatedUser) {
        return {
            totalRoles: user.roles.length,
            roles: user.roles,
            isAdmin: user.roles.some((role) => role.roleName === 'Admin'),
            isCounsellor: user.roles.some((role) => role.roleName === 'Counsellor'),
        };
    }

    /**
     * Example 6: Multiple permission check (OR logic)
     * User needs either 'USER_MANAGEMENT_DELETE' OR 'ADMIN_ALL' permission
     */
    @Post('admin-action')
    @UseGuards(PermissionGuard)
    @Permissions('USER_MANAGEMENT_DELETE', 'ADMIN_ALL')
    @ApiOperation({ summary: 'Admin action - requires USER_MANAGEMENT_DELETE OR ADMIN_ALL permission' })
    adminAction(@CurrentUser() user: AuthenticatedUser) {
        return {
            message: 'Admin action executed successfully',
            executedBy: user.email,
            permissions: user.permissions,
        };
    }
}
