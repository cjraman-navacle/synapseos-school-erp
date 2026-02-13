import {
    Controller,
    Get,
    Post,
    Put,
    Delete,
    Body,
    Param,
    UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../modules/auth/guards/jwt-auth.guard';
import {
    CurrentUser,
    TenantId,
    BranchId,
    UserId,
    UserPermissions,
    UserMenuPermissions,
    UserRoles,
    UserEmail,
    AuthenticatedUser,
} from '../decorators';
import {
    RequirePermissions,
    RequireAnyPermission,
    RequireRole,
    RequireMenuAccess,
    Public,
} from '../decorators';
import {
    PermissionsGuard,
    AnyPermissionGuard,
    RoleGuard,
    MenuPermissionsGuard,
} from '../guards';

/**
 * Example Controller demonstrating all custom decorators and guards
 */
@ApiTags('Examples - Decorators & Guards')
@Controller('examples/decorators')
@ApiBearerAuth()
export class DecoratorsExampleController {
    // =========================================================================
    // CONTEXT EXTRACTION DECORATORS
    // =========================================================================

    /**
     * Example 1: Extract entire user object
     */
    @Get('current-user')
    @UseGuards(JwtAuthGuard)
    @ApiOperation({ summary: 'Get current user using @CurrentUser()' })
    getCurrentUser(@CurrentUser() user: AuthenticatedUser) {
        return {
            message: 'Current user extracted successfully',
            user: {
                userId: user.userId,
                email: user.email,
                tenantId: user.tenantId,
                branchId: user.branchId,
                rolesCount: user.roles.length,
                permissionsCount: user.permissions.length,
            },
        };
    }

    /**
     * Example 2: Extract individual context fields
     */
    @Get('context-fields')
    @UseGuards(JwtAuthGuard)
    @ApiOperation({ summary: 'Extract individual fields using specific decorators' })
    getContextFields(
        @TenantId() tenantId: string,
        @BranchId() branchId: string | null,
        @UserId() userId: string,
        @UserEmail() email: string,
    ) {
        return {
            message: 'Context fields extracted successfully',
            tenantId,
            branchId,
            userId,
            email,
        };
    }

    /**
     * Example 3: Extract permissions and roles
     */
    @Get('auth-data')
    @UseGuards(JwtAuthGuard)
    @ApiOperation({ summary: 'Extract permissions and roles' })
    getAuthData(
        @UserPermissions() permissions: string[],
        @UserRoles() roles: AuthenticatedUser['roles'],
        @UserMenuPermissions() menuPermissions: AuthenticatedUser['menuPermissions'],
    ) {
        return {
            message: 'Authorization data extracted successfully',
            permissions,
            roles,
            accessibleMenus: menuPermissions.filter((m) => m.canView).length,
        };
    }

    // =========================================================================
    // PERMISSION-BASED GUARDS (AND LOGIC)
    // =========================================================================

    /**
     * Example 4: Require ALL permissions (AND logic)
     */
    @Post('enquiry')
    @UseGuards(JwtAuthGuard, PermissionsGuard)
    @RequirePermissions('ADMISSION_ENQUIRY_CREATE', 'ADMISSION_ENQUIRY_UPDATE')
    @ApiOperation({
        summary: 'Create enquiry - requires BOTH create AND update permissions',
    })
    createEnquiry(@Body() data: any, @UserId() userId: string) {
        return {
            message: 'Enquiry created successfully',
            createdBy: userId,
            requiredPermissions: ['ADMISSION_ENQUIRY_CREATE', 'ADMISSION_ENQUIRY_UPDATE'],
        };
    }

    /**
     * Example 5: Require ANY permission (OR logic)
     */
    @Put('followup/:id')
    @UseGuards(JwtAuthGuard, AnyPermissionGuard)
    @RequireAnyPermission('ADMISSION_FOLLOWUP_UPDATE', 'ADMISSION_FOLLOWUP_CLOSE')
    @ApiOperation({
        summary: 'Update followup - requires EITHER update OR close permission',
    })
    updateFollowup(@Param('id') id: string, @Body() data: any) {
        return {
            message: 'Followup updated successfully',
            followupId: id,
            acceptedPermissions: ['ADMISSION_FOLLOWUP_UPDATE', 'ADMISSION_FOLLOWUP_CLOSE'],
        };
    }

    // =========================================================================
    // ROLE-BASED GUARDS
    // =========================================================================

    /**
     * Example 6: Require specific role
     */
    @Get('counsellor-dashboard')
    @UseGuards(JwtAuthGuard, RoleGuard)
    @RequireRole('COUNSELLOR', 'TEACHER')
    @ApiOperation({ summary: 'Counsellor dashboard - requires Counsellor or Teacher role' })
    getCounsellorDashboard(@UserRoles() roles: AuthenticatedUser['roles']) {
        return {
            message: 'Counsellor dashboard data',
            userRoles: roles.map((r) => r.roleName),
            requiredRoles: ['COUNSELLOR', 'TEACHER'],
        };
    }

    /**
     * Example 7: Admin-only endpoint
     */
    @Delete('user/:id')
    @UseGuards(JwtAuthGuard, RoleGuard)
    @RequireRole('ADMIN', 'SUPER_ADMIN')
    @ApiOperation({ summary: 'Delete user - Admin only' })
    deleteUser(@Param('id') id: string, @UserEmail() adminEmail: string) {
        return {
            message: 'User deleted successfully',
            deletedUserId: id,
            deletedBy: adminEmail,
        };
    }

    // =========================================================================
    // MENU-BASED GUARDS
    // =========================================================================

    /**
     * Example 8: Require menu access
     */
    @Get('dashboard')
    @UseGuards(JwtAuthGuard, MenuPermissionsGuard)
    @RequireMenuAccess('DASHBOARD')
    @ApiOperation({ summary: 'Dashboard - requires view access to DASHBOARD menu' })
    getDashboard(@UserMenuPermissions() menuPermissions: AuthenticatedUser['menuPermissions']) {
        const dashboardMenu = menuPermissions.find((m) => m.menuCode === 'DASHBOARD');
        return {
            message: 'Dashboard data',
            menuAccess: dashboardMenu,
        };
    }

    /**
     * Example 9: Require multiple menu access
     */
    @Get('reports')
    @UseGuards(JwtAuthGuard, MenuPermissionsGuard)
    @RequireMenuAccess('REPORTS', 'DASHBOARD')
    @ApiOperation({ summary: 'Reports - requires access to both REPORTS and DASHBOARD menus' })
    getReports(@TenantId() tenantId: string) {
        return {
            message: 'Reports data',
            tenantId,
            requiredMenus: ['REPORTS', 'DASHBOARD'],
        };
    }

    // =========================================================================
    // COMBINED GUARDS
    // =========================================================================

    /**
     * Example 10: Combine multiple guards
     */
    @Post('assessment')
    @UseGuards(JwtAuthGuard, RoleGuard, PermissionsGuard, MenuPermissionsGuard)
    @RequireRole('COUNSELLOR', 'TEACHER')
    @RequirePermissions('ADMISSION_ASSESSMENT_CREATE')
    @RequireMenuAccess('ASSESSMENTS')
    @ApiOperation({
        summary: 'Create assessment - requires role, permission, and menu access',
    })
    createAssessment(
        @Body() data: any,
        @CurrentUser() user: AuthenticatedUser,
    ) {
        return {
            message: 'Assessment created successfully',
            createdBy: user.email,
            userRole: user.roles[0]?.roleName,
            checks: {
                roleCheck: 'COUNSELLOR or TEACHER',
                permissionCheck: 'ADMISSION_ASSESSMENT_CREATE',
                menuCheck: 'ASSESSMENTS',
            },
        };
    }

    // =========================================================================
    // PUBLIC ENDPOINT
    // =========================================================================

    /**
     * Example 11: Public endpoint (no authentication required)
     */
    @Get('public/health')
    @Public()
    @ApiOperation({ summary: 'Public health check - no authentication required' })
    healthCheck() {
        return {
            status: 'ok',
            timestamp: new Date().toISOString(),
            message: 'This endpoint is public and does not require authentication',
        };
    }

    // =========================================================================
    // ADVANCED USAGE
    // =========================================================================

    /**
     * Example 12: Mix decorators for complex logic
     */
    @Get('my-enquiries')
    @UseGuards(JwtAuthGuard, AnyPermissionGuard)
    @RequireAnyPermission('ADMISSION_ENQUIRY_READ', 'ADMISSION_ENQUIRY_UPDATE')
    @ApiOperation({ summary: 'Get my enquiries - complex decorator usage' })
    getMyEnquiries(
        @UserId() userId: string,
        @TenantId() tenantId: string,
        @BranchId() branchId: string | null,
        @UserPermissions() permissions: string[],
    ) {
        const canUpdate = permissions.includes('ADMISSION_ENQUIRY_UPDATE');
        const canDelete = permissions.includes('ADMISSION_ENQUIRY_DELETE');

        return {
            message: 'User enquiries retrieved',
            userId,
            tenantId,
            branchId,
            capabilities: {
                canRead: true, // Already verified by guard
                canUpdate,
                canDelete,
            },
        };
    }
}
