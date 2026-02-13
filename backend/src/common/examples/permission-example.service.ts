import { Injectable } from '@nestjs/common';
import { PermissionService } from '../services/permission.service';

/**
 * Example Service demonstrating PermissionService usage
 * 
 * Shows various patterns for programmatic permission checking
 */
@Injectable()
export class PermissionExampleService {
    constructor(private readonly permissionService: PermissionService) { }

    // =========================================================================
    // PERMISSION CHECKING
    // =========================================================================

    /**
     * Example 1: Check single permission
     */
    async createEnquiry(data: any) {
        if (!this.permissionService.hasPermission('ADMISSION_ENQUIRY_CREATE')) {
            return { error: 'Insufficient permissions' };
        }

        return { message: 'Enquiry created', data };
    }

    /**
     * Example 2: Require permission (throws exception)
     */
    async deleteUser(userId: string) {
        // Throws ForbiddenException if user doesn't have permission
        this.permissionService.requirePermission('USER_MANAGEMENT_DELETE');

        return { message: 'User deleted', userId };
    }

    /**
     * Example 3: Check ANY permission (OR logic)
     */
    async updateFollowup(id: string, data: any) {
        if (
            !this.permissionService.hasAnyPermission([
                'ADMISSION_FOLLOWUP_UPDATE',
                'ADMISSION_FOLLOWUP_CLOSE',
            ])
        ) {
            return { error: 'Need either UPDATE or CLOSE permission' };
        }

        return { message: 'Followup updated', id, data };
    }

    /**
     * Example 4: Require ANY permission (throws exception)
     */
    async processFollowup(id: string) {
        this.permissionService.requireAnyPermission([
            'ADMISSION_FOLLOWUP_UPDATE',
            'ADMISSION_FOLLOWUP_CLOSE',
        ]);

        return { message: 'Followup processed', id };
    }

    /**
     * Example 5: Check ALL permissions (AND logic)
     */
    async approveEnquiry(id: string) {
        if (
            !this.permissionService.hasAllPermissions([
                'ADMISSION_ENQUIRY_UPDATE',
                'ADMISSION_ENQUIRY_APPROVE',
            ])
        ) {
            return { error: 'Need both UPDATE and APPROVE permissions' };
        }

        return { message: 'Enquiry approved', id };
    }

    /**
     * Example 6: Require ALL permissions (throws exception)
     */
    async finalizeEnquiry(id: string) {
        this.permissionService.requireAllPermissions([
            'ADMISSION_ENQUIRY_UPDATE',
            'ADMISSION_ENQUIRY_APPROVE',
        ]);

        return { message: 'Enquiry finalized', id };
    }

    // =========================================================================
    // MENU ACCESS CHECKING
    // =========================================================================

    /**
     * Example 7: Check menu access
     */
    async getDashboard() {
        if (!this.permissionService.hasMenuAccess('DASHBOARD', 'view')) {
            return { error: 'No dashboard access' };
        }

        return { message: 'Dashboard data' };
    }

    /**
     * Example 8: Require menu access (throws exception)
     */
    async createFromMenu(menuCode: string, data: any) {
        this.permissionService.requireMenuAccess(menuCode, 'create');

        return { message: `Created via ${menuCode} menu`, data };
    }

    /**
     * Example 9: Check specific menu actions
     */
    async getMenuCapabilities(menuCode: string) {
        return {
            menuCode,
            canView: this.permissionService.canViewMenu(menuCode),
            canCreate: this.permissionService.canCreateOnMenu(menuCode),
            canEdit: this.permissionService.canEditOnMenu(menuCode),
            canDelete: this.permissionService.canDeleteOnMenu(menuCode),
        };
    }

    /**
     * Example 10: Get accessible menus
     */
    async getNavigationMenus() {
        const accessibleMenus = this.permissionService.getAccessibleMenus();

        return {
            message: 'Accessible menus',
            menus: accessibleMenus,
            count: accessibleMenus.length,
        };
    }

    /**
     * Example 11: Get menu permissions
     */
    async getMenuDetails(menuCode: string) {
        const menuPermissions = this.permissionService.getMenuPermissions(menuCode);

        if (!menuPermissions) {
            return { error: 'Menu not found or no access' };
        }

        return {
            menuCode: menuPermissions.menuCode,
            permissions: {
                canView: menuPermissions.canView,
                canCreate: menuPermissions.canCreate,
                canEdit: menuPermissions.canEdit,
                canDelete: menuPermissions.canDelete,
            },
        };
    }

    // =========================================================================
    // RESOURCE ACCESS CHECKING
    // =========================================================================

    /**
     * Example 12: Check resource access
     */
    async accessResource(resourceType: string, action: string) {
        if (!this.permissionService.canAccessResource(resourceType, action)) {
            return { error: `Cannot ${action} ${resourceType}` };
        }

        return { message: `Can ${action} ${resourceType}` };
    }

    /**
     * Example 13: Require resource access (throws exception)
     */
    async performResourceAction(resourceType: string, action: string, data: any) {
        this.permissionService.requireResourceAccess(resourceType, action);

        return {
            message: `Performed ${action} on ${resourceType}`,
            data,
        };
    }

    /**
     * Example 14: Get resource CRUD access
     */
    async getResourceCapabilities(resourceType: string) {
        const access = this.permissionService.getResourceAccess(resourceType);

        return {
            resourceType,
            access,
        };
    }

    // =========================================================================
    // ROLE CHECKING
    // =========================================================================

    /**
     * Example 15: Check role
     */
    async getAdminData() {
        if (!this.permissionService.hasRole('ADMIN')) {
            return { error: 'Admin role required' };
        }

        return { message: 'Admin data' };
    }

    /**
     * Example 16: Require role (throws exception)
     */
    async performAdminAction() {
        this.permissionService.requireRole('ADMIN');

        return { message: 'Admin action performed' };
    }

    /**
     * Example 17: Check ANY role
     */
    async getTeachingStaffData() {
        if (!this.permissionService.hasAnyRole(['TEACHER', 'COUNSELLOR'])) {
            return { error: 'Teaching staff role required' };
        }

        return { message: 'Teaching staff data' };
    }

    /**
     * Example 18: Require ANY role (throws exception)
     */
    async accessTeachingResources() {
        this.permissionService.requireAnyRole(['TEACHER', 'COUNSELLOR']);

        return { message: 'Teaching resources' };
    }

    // =========================================================================
    // CONDITIONAL LOGIC BASED ON PERMISSIONS
    // =========================================================================

    /**
     * Example 19: Different logic based on permissions
     */
    async getEnquiries() {
        const hasViewAll = this.permissionService.hasPermission(
            'ADMISSION_ENQUIRY_VIEW_ALL',
        );
        const hasViewOwn = this.permissionService.hasPermission('ADMISSION_ENQUIRY_READ');

        if (hasViewAll) {
            return { message: 'All enquiries', scope: 'all' };
        } else if (hasViewOwn) {
            return { message: 'My enquiries', scope: 'own' };
        } else {
            return { error: 'No access to enquiries' };
        }
    }

    /**
     * Example 20: Different logic based on roles
     */
    async getDashboardData() {
        if (this.permissionService.hasRole('ADMIN')) {
            return { message: 'Admin dashboard', widgets: ['all'] };
        } else if (this.permissionService.hasRole('COUNSELLOR')) {
            return { message: 'Counsellor dashboard', widgets: ['enquiries', 'followups'] };
        } else if (this.permissionService.hasRole('TEACHER')) {
            return { message: 'Teacher dashboard', widgets: ['students', 'assessments'] };
        } else {
            return { message: 'Basic dashboard', widgets: ['profile'] };
        }
    }

    // =========================================================================
    // UTILITY METHODS
    // =========================================================================

    /**
     * Example 21: Get all permissions
     */
    async getUserPermissions() {
        const permissions = this.permissionService.getAllPermissions();

        return {
            message: 'User permissions',
            permissions,
            count: permissions.length,
        };
    }

    /**
     * Example 22: Get all roles
     */
    async getUserRoles() {
        const roles = this.permissionService.getAllRoles();

        return {
            message: 'User roles',
            roles: roles.map((r) => r.roleName),
            count: roles.length,
        };
    }

    /**
     * Example 23: Get permission summary
     */
    async getPermissionSummary() {
        const summary = this.permissionService.getPermissionSummary();

        return {
            message: 'Permission summary',
            summary,
        };
    }

    /**
     * Example 24: Check authentication
     */
    async checkAuth() {
        if (!this.permissionService.isAuthenticated()) {
            return { error: 'Not authenticated' };
        }

        return { message: 'Authenticated' };
    }

    /**
     * Example 25: Require authentication (throws exception)
     */
    async protectedAction() {
        this.permissionService.requireAuthentication();

        return { message: 'Protected action performed' };
    }

    // =========================================================================
    // COMPLEX SCENARIOS
    // =========================================================================

    /**
     * Example 26: Multi-level permission check
     */
    async complexAction(data: any) {
        // Check authentication
        this.permissionService.requireAuthentication();

        // Check role
        this.permissionService.requireAnyRole(['COUNSELLOR', 'ADMIN']);

        // Check permission
        this.permissionService.requirePermission('ADMISSION_ENQUIRY_CREATE');

        // Check menu access
        this.permissionService.requireMenuAccess('ENQUIRIES', 'create');

        return {
            message: 'Complex action performed',
            data,
        };
    }

    /**
     * Example 27: Dynamic permission building
     */
    async dynamicPermissionCheck(module: string, entity: string, action: string) {
        const resourceType = `${module}_${entity}`.toUpperCase();

        if (!this.permissionService.canAccessResource(resourceType, action)) {
            return {
                error: `Cannot ${action} ${resourceType}`,
                required: `${resourceType}_${action}`,
            };
        }

        return {
            message: `Can ${action} ${resourceType}`,
            permission: `${resourceType}_${action}`,
        };
    }

    /**
     * Example 28: Batch permission check
     */
    async checkMultiplePermissions(permissions: string[]) {
        const results = permissions.map((permission) => ({
            permission,
            hasAccess: this.permissionService.hasPermission(permission),
        }));

        return {
            message: 'Permission check results',
            results,
            totalChecked: permissions.length,
            granted: results.filter((r) => r.hasAccess).length,
            denied: results.filter((r) => !r.hasAccess).length,
        };
    }
}
