import { Injectable, ForbiddenException } from '@nestjs/common';
import { RequestContextService } from './request-context.service';

/**
 * PermissionService
 * 
 * Provides programmatic permission checking for authorization logic.
 * Works with RequestContextService to access user permissions from JWT.
 * 
 * @example
 * ```typescript
 * // In a service
 * constructor(private readonly permissionService: PermissionService) {}
 * 
 * async createEnquiry(data: any) {
 *   if (!this.permissionService.hasPermission('ADMISSION_ENQUIRY_CREATE')) {
 *     throw new ForbiddenException('Insufficient permissions');
 *   }
 *   return this.repository.create(data);
 * }
 * ```
 */
@Injectable()
export class PermissionService {
    constructor(private readonly context: RequestContextService) { }

    // =========================================================================
    // PERMISSION CHECKING
    // =========================================================================

    /**
     * Check if user has a specific permission
     * 
     * @param permission - Permission code to check (e.g., 'ADMISSION_ENQUIRY_CREATE')
     * @returns true if user has the permission, false otherwise
     * 
     * @example
     * ```typescript
     * if (this.permissionService.hasPermission('USER_MANAGEMENT_DELETE')) {
     *   // User can delete users
     * }
     * ```
     */
    hasPermission(permission: string): boolean {
        const permissions = this.context.getPermissions();
        return permissions.includes(permission);
    }

    /**
     * Check if user has ANY of the specified permissions (OR logic)
     * 
     * @param permissions - Array of permission codes
     * @returns true if user has at least one permission, false otherwise
     * 
     * @example
     * ```typescript
     * if (this.permissionService.hasAnyPermission([
     *   'ADMISSION_FOLLOWUP_UPDATE',
     *   'ADMISSION_FOLLOWUP_CLOSE'
     * ])) {
     *   // User can either update or close followups
     * }
     * ```
     */
    hasAnyPermission(permissions: string[]): boolean {
        const userPermissions = this.context.getPermissions();
        return permissions.some((p) => userPermissions.includes(p));
    }

    /**
     * Check if user has ALL of the specified permissions (AND logic)
     * 
     * @param permissions - Array of permission codes
     * @returns true if user has all permissions, false otherwise
     * 
     * @example
     * ```typescript
     * if (this.permissionService.hasAllPermissions([
     *   'ADMISSION_ENQUIRY_UPDATE',
     *   'ADMISSION_ENQUIRY_APPROVE'
     * ])) {
     *   // User can both update and approve enquiries
     * }
     * ```
     */
    hasAllPermissions(permissions: string[]): boolean {
        const userPermissions = this.context.getPermissions();
        return permissions.every((p) => userPermissions.includes(p));
    }

    /**
     * Require a specific permission (throws exception if not present)
     * 
     * @param permission - Permission code to require
     * @param errorMessage - Optional custom error message
     * @throws ForbiddenException if user doesn't have the permission
     * 
     * @example
     * ```typescript
     * async deleteUser(id: string) {
     *   this.permissionService.requirePermission('USER_MANAGEMENT_DELETE');
     *   return this.repository.delete(id);
     * }
     * ```
     */
    requirePermission(permission: string, errorMessage?: string): void {
        if (!this.hasPermission(permission)) {
            throw new ForbiddenException(
                errorMessage || `Missing required permission: ${permission}`,
            );
        }
    }

    /**
     * Require ANY of the specified permissions (throws exception if none present)
     * 
     * @param permissions - Array of permission codes
     * @param errorMessage - Optional custom error message
     * @throws ForbiddenException if user doesn't have any of the permissions
     * 
     * @example
     * ```typescript
     * async updateFollowup(id: string) {
     *   this.permissionService.requireAnyPermission([
     *     'ADMISSION_FOLLOWUP_UPDATE',
     *     'ADMISSION_FOLLOWUP_CLOSE'
     *   ]);
     *   return this.repository.update(id);
     * }
     * ```
     */
    requireAnyPermission(permissions: string[], errorMessage?: string): void {
        if (!this.hasAnyPermission(permissions)) {
            throw new ForbiddenException(
                errorMessage ||
                `Missing required permissions. Need at least one of: ${permissions.join(', ')}`,
            );
        }
    }

    /**
     * Require ALL of the specified permissions (throws exception if any missing)
     * 
     * @param permissions - Array of permission codes
     * @param errorMessage - Optional custom error message
     * @throws ForbiddenException if user doesn't have all permissions
     * 
     * @example
     * ```typescript
     * async approveEnquiry(id: string) {
     *   this.permissionService.requireAllPermissions([
     *     'ADMISSION_ENQUIRY_UPDATE',
     *     'ADMISSION_ENQUIRY_APPROVE'
     *   ]);
     *   return this.repository.update(id, { status: 'APPROVED' });
     * }
     * ```
     */
    requireAllPermissions(permissions: string[], errorMessage?: string): void {
        if (!this.hasAllPermissions(permissions)) {
            const userPermissions = this.context.getPermissions();
            const missing = permissions.filter((p) => !userPermissions.includes(p));
            throw new ForbiddenException(
                errorMessage || `Missing required permissions: ${missing.join(', ')}`,
            );
        }
    }

    // =========================================================================
    // MENU ACCESS CHECKING
    // =========================================================================

    /**
     * Check if user has menu access for a specific action
     * 
     * @param menuCode - Menu code (e.g., 'DASHBOARD', 'ENQUIRIES')
     * @param action - CRUD action: 'view', 'create', 'edit', or 'delete'
     * @returns true if user has access, false otherwise
     * 
     * @example
     * ```typescript
     * if (this.permissionService.hasMenuAccess('ENQUIRIES', 'create')) {
     *   // User can create enquiries via the menu
     * }
     * ```
     */
    hasMenuAccess(
        menuCode: string,
        action: 'view' | 'create' | 'edit' | 'delete',
    ): boolean {
        const menuPermissions = this.context.getMenuPermissions();
        const menu = menuPermissions.find(
            (m) => m.menuCode.toUpperCase() === menuCode.toUpperCase(),
        );

        if (!menu) return false;

        const actionMap = {
            view: menu.canView,
            create: menu.canCreate,
            edit: menu.canEdit,
            delete: menu.canDelete,
        };

        return actionMap[action] || false;
    }

    /**
     * Check if user can view a menu
     * 
     * @param menuCode - Menu code
     * @returns true if user can view the menu, false otherwise
     */
    canViewMenu(menuCode: string): boolean {
        return this.hasMenuAccess(menuCode, 'view');
    }

    /**
     * Check if user can create via a menu
     * 
     * @param menuCode - Menu code
     * @returns true if user can create via the menu, false otherwise
     */
    canCreateOnMenu(menuCode: string): boolean {
        return this.hasMenuAccess(menuCode, 'create');
    }

    /**
     * Check if user can edit via a menu
     * 
     * @param menuCode - Menu code
     * @returns true if user can edit via the menu, false otherwise
     */
    canEditOnMenu(menuCode: string): boolean {
        return this.hasMenuAccess(menuCode, 'edit');
    }

    /**
     * Check if user can delete via a menu
     * 
     * @param menuCode - Menu code
     * @returns true if user can delete via the menu, false otherwise
     */
    canDeleteOnMenu(menuCode: string): boolean {
        return this.hasMenuAccess(menuCode, 'delete');
    }

    /**
     * Require menu access (throws exception if not present)
     * 
     * @param menuCode - Menu code
     * @param action - CRUD action
     * @param errorMessage - Optional custom error message
     * @throws ForbiddenException if user doesn't have menu access
     * 
     * @example
     * ```typescript
     * async getDashboard() {
     *   this.permissionService.requireMenuAccess('DASHBOARD', 'view');
     *   return this.dashboardService.getData();
     * }
     * ```
     */
    requireMenuAccess(
        menuCode: string,
        action: 'view' | 'create' | 'edit' | 'delete',
        errorMessage?: string,
    ): void {
        if (!this.hasMenuAccess(menuCode, action)) {
            throw new ForbiddenException(
                errorMessage ||
                `Cannot ${action} on menu: ${menuCode}. Access denied.`,
            );
        }
    }

    /**
     * Get all accessible menus for the current user
     * 
     * @returns Array of menu codes that user can view
     * 
     * @example
     * ```typescript
     * const menus = this.permissionService.getAccessibleMenus();
     * // ['DASHBOARD', 'ENQUIRIES', 'FOLLOWUPS']
     * ```
     */
    getAccessibleMenus(): string[] {
        const menuPermissions = this.context.getMenuPermissions();
        return menuPermissions.filter((m) => m.canView).map((m) => m.menuCode);
    }

    /**
     * Get menu permissions for a specific menu
     * 
     * @param menuCode - Menu code
     * @returns Menu permission object or undefined if not found
     */
    getMenuPermissions(menuCode: string): {
        menuId: string;
        menuCode: string;
        canView: boolean;
        canCreate: boolean;
        canEdit: boolean;
        canDelete: boolean;
    } | undefined {
        const menuPermissions = this.context.getMenuPermissions();
        return menuPermissions.find(
            (m) => m.menuCode.toUpperCase() === menuCode.toUpperCase(),
        );
    }

    // =========================================================================
    // RESOURCE ACCESS CHECKING
    // =========================================================================

    /**
     * Check if user can access a resource with a specific action
     * Uses MODULE_ENTITY_ACTION naming convention
     * 
     * @param resourceType - Resource type (e.g., 'ADMISSION_ENQUIRY', 'STUDENT_PROFILE')
     * @param action - Action (e.g., 'CREATE', 'READ', 'UPDATE', 'DELETE')
     * @returns true if user has access, false otherwise
     * 
     * @example
     * ```typescript
     * if (this.permissionService.canAccessResource('ADMISSION_ENQUIRY', 'CREATE')) {
     *   // User can create enquiries
     * }
     * ```
     */
    canAccessResource(resourceType: string, action: string): boolean {
        const permissionCode = `${resourceType}_${action}`.toUpperCase();
        return this.hasPermission(permissionCode);
    }

    /**
     * Require resource access (throws exception if not present)
     * 
     * @param resourceType - Resource type
     * @param action - Action
     * @param errorMessage - Optional custom error message
     * @throws ForbiddenException if user doesn't have access
     * 
     * @example
     * ```typescript
     * async createEnquiry(data: any) {
     *   this.permissionService.requireResourceAccess('ADMISSION_ENQUIRY', 'CREATE');
     *   return this.repository.create(data);
     * }
     * ```
     */
    requireResourceAccess(
        resourceType: string,
        action: string,
        errorMessage?: string,
    ): void {
        const permissionCode = `${resourceType}_${action}`.toUpperCase();
        this.requirePermission(permissionCode, errorMessage);
    }

    /**
     * Check if user can perform CRUD operations on a resource
     * 
     * @param resourceType - Resource type
     * @returns Object with CRUD access flags
     * 
     * @example
     * ```typescript
     * const access = this.permissionService.getResourceAccess('ADMISSION_ENQUIRY');
     * // { canCreate: true, canRead: true, canUpdate: true, canDelete: false }
     * ```
     */
    getResourceAccess(resourceType: string): {
        canCreate: boolean;
        canRead: boolean;
        canUpdate: boolean;
        canDelete: boolean;
    } {
        return {
            canCreate: this.canAccessResource(resourceType, 'CREATE'),
            canRead: this.canAccessResource(resourceType, 'READ'),
            canUpdate: this.canAccessResource(resourceType, 'UPDATE'),
            canDelete: this.canAccessResource(resourceType, 'DELETE'),
        };
    }

    // =========================================================================
    // ROLE CHECKING
    // =========================================================================

    /**
     * Check if user has a specific role
     * 
     * @param roleName - Role name (case-insensitive)
     * @returns true if user has the role, false otherwise
     * 
     * @example
     * ```typescript
     * if (this.permissionService.hasRole('ADMIN')) {
     *   // User is an admin
     * }
     * ```
     */
    hasRole(roleName: string): boolean {
        return this.context.hasRole(roleName);
    }

    /**
     * Check if user has ANY of the specified roles
     * 
     * @param roleNames - Array of role names
     * @returns true if user has at least one role, false otherwise
     * 
     * @example
     * ```typescript
     * if (this.permissionService.hasAnyRole(['TEACHER', 'COUNSELLOR'])) {
     *   // User is either a teacher or counsellor
     * }
     * ```
     */
    hasAnyRole(roleNames: string[]): boolean {
        return this.context.hasAnyRole(...roleNames);
    }

    /**
     * Require a specific role (throws exception if not present)
     * 
     * @param roleName - Role name
     * @param errorMessage - Optional custom error message
     * @throws ForbiddenException if user doesn't have the role
     * 
     * @example
     * ```typescript
     * async getAdminData() {
     *   this.permissionService.requireRole('ADMIN');
     *   return this.adminService.getData();
     * }
     * ```
     */
    requireRole(roleName: string, errorMessage?: string): void {
        if (!this.hasRole(roleName)) {
            throw new ForbiddenException(
                errorMessage || `Required role: ${roleName}. Access denied.`,
            );
        }
    }

    /**
     * Require ANY of the specified roles (throws exception if none present)
     * 
     * @param roleNames - Array of role names
     * @param errorMessage - Optional custom error message
     * @throws ForbiddenException if user doesn't have any of the roles
     */
    requireAnyRole(roleNames: string[], errorMessage?: string): void {
        if (!this.hasAnyRole(roleNames)) {
            throw new ForbiddenException(
                errorMessage ||
                `Required roles: ${roleNames.join(' or ')}. Access denied.`,
            );
        }
    }

    // =========================================================================
    // UTILITY METHODS
    // =========================================================================

    /**
     * Get all user permissions
     * 
     * @returns Array of permission codes
     */
    getAllPermissions(): string[] {
        return this.context.getPermissions();
    }

    /**
     * Get all user roles
     * 
     * @returns Array of role objects
     */
    getAllRoles(): { roleId: string; roleName: string }[] {
        return this.context.getRoles();
    }

    /**
     * Get user's permission summary
     * 
     * @returns Summary object with counts and lists
     * 
     * @example
     * ```typescript
     * const summary = this.permissionService.getPermissionSummary();
     * // {
     * //   permissionCount: 15,
     * //   roleCount: 2,
     * //   accessibleMenuCount: 5,
     * //   permissions: [...],
     * //   roles: [...],
     * //   accessibleMenus: [...]
     * // }
     * ```
     */
    getPermissionSummary(): {
        permissionCount: number;
        roleCount: number;
        accessibleMenuCount: number;
        permissions: string[];
        roles: string[];
        accessibleMenus: string[];
    } {
        const permissions = this.getAllPermissions();
        const roles = this.getAllRoles();
        const accessibleMenus = this.getAccessibleMenus();

        return {
            permissionCount: permissions.length,
            roleCount: roles.length,
            accessibleMenuCount: accessibleMenus.length,
            permissions,
            roles: roles.map((r) => r.roleName),
            accessibleMenus,
        };
    }

    /**
     * Check if user is authenticated
     * 
     * @returns true if user is authenticated, false otherwise
     */
    isAuthenticated(): boolean {
        return this.context.isAuthenticated();
    }

    /**
     * Require authentication (throws exception if not authenticated)
     * 
     * @throws ForbiddenException if user is not authenticated
     */
    requireAuthentication(): void {
        if (!this.isAuthenticated()) {
            throw new ForbiddenException('Authentication required');
        }
    }
}
