import { Injectable } from '@nestjs/common';
import { ClsService } from 'nestjs-cls';

/**
 * Request Context Store Interface
 * Defines the structure of data stored in the request context
 */
export interface RequestContextStore {
    /** Tenant ID from authenticated user */
    tenantId?: string;

    /** Branch ID from authenticated user (nullable) */
    branchId?: string | null;

    /** User ID from authenticated user */
    userId?: string;

    /** User email from authenticated user */
    email?: string;

    /** User permissions array */
    permissions?: string[];

    /** User roles array */
    roles?: {
        roleId: string;
        roleName: string;
    }[];

    /** User menu permissions array */
    menuPermissions?: {
        menuId: string;
        menuCode: string;
        canView: boolean;
        canCreate: boolean;
        canEdit: boolean;
        canDelete: boolean;
    }[];

    /** Request ID for tracking */
    requestId?: string;

    /** Request timestamp */
    timestamp?: Date;

    /** Request path */
    path?: string;

    /** Request method */
    method?: string;
}

/**
 * RequestContextService
 * 
 * Provides request-scoped storage for user context using CLS (Continuation-Local Storage).
 * This allows accessing user information across services, repositories, and interceptors
 * without explicitly passing it through function parameters.
 * 
 * @example
 * ```typescript
 * // In a service
 * constructor(private readonly context: RequestContextService) {}
 * 
 * async findData() {
 *   const tenantId = this.context.getTenantId();
 *   const userId = this.context.getUserId();
 *   return this.repository.find({ tenantId, userId });
 * }
 * ```
 */
@Injectable()
export class RequestContextService {
    constructor(private readonly cls: ClsService) { }

    // =========================================================================
    // SETTERS - Used by interceptors/middleware to populate context
    // =========================================================================

    /**
     * Set the entire user context from authenticated user
     */
    setUserContext(user: {
        tenantId: string;
        branchId: string | null;
        userId: string;
        email: string;
        permissions: string[];
        roles: { roleId: string; roleName: string }[];
        menuPermissions: any[];
    }): void {
        this.cls.set('tenantId', user.tenantId);
        this.cls.set('branchId', user.branchId);
        this.cls.set('userId', user.userId);
        this.cls.set('email', user.email);
        this.cls.set('permissions', user.permissions);
        this.cls.set('roles', user.roles);
        this.cls.set('menuPermissions', user.menuPermissions);
    }

    /**
     * Set tenant ID
     */
    setTenantId(tenantId: string): void {
        this.cls.set('tenantId', tenantId);
    }

    /**
     * Set branch ID
     */
    setBranchId(branchId: string | null): void {
        this.cls.set('branchId', branchId);
    }

    /**
     * Set user ID
     */
    setUserId(userId: string): void {
        this.cls.set('userId', userId);
    }

    /**
     * Set user email
     */
    setEmail(email: string): void {
        this.cls.set('email', email);
    }

    /**
     * Set user permissions
     */
    setPermissions(permissions: string[]): void {
        this.cls.set('permissions', permissions);
    }

    /**
     * Set user roles
     */
    setRoles(roles: { roleId: string; roleName: string }[]): void {
        this.cls.set('roles', roles);
    }

    /**
     * Set menu permissions
     */
    setMenuPermissions(menuPermissions: any[]): void {
        this.cls.set('menuPermissions', menuPermissions);
    }

    /**
     * Set request metadata
     */
    setRequestMetadata(metadata: {
        requestId?: string;
        timestamp?: Date;
        path?: string;
        method?: string;
    }): void {
        if (metadata.requestId) this.cls.set('requestId', metadata.requestId);
        if (metadata.timestamp) this.cls.set('timestamp', metadata.timestamp);
        if (metadata.path) this.cls.set('path', metadata.path);
        if (metadata.method) this.cls.set('method', metadata.method);
    }

    // =========================================================================
    // GETTERS - Used across the application to access context
    // =========================================================================

    /**
     * Get tenant ID
     * @throws Error if tenant ID is not set
     */
    getTenantId(): string {
        const tenantId = this.cls.get('tenantId');
        if (!tenantId) {
            throw new Error('Tenant ID not found in request context');
        }
        return tenantId;
    }

    /**
     * Get tenant ID or return null if not set
     */
    getTenantIdOrNull(): string | null {
        return this.cls.get('tenantId') || null;
    }

    /**
     * Get branch ID (nullable)
     */
    getBranchId(): string | null {
        return this.cls.get('branchId') || null;
    }

    /**
     * Get user ID
     * @throws Error if user ID is not set
     */
    getUserId(): string {
        const userId = this.cls.get('userId');
        if (!userId) {
            throw new Error('User ID not found in request context');
        }
        return userId;
    }

    /**
     * Get user ID or return null if not set
     */
    getUserIdOrNull(): string | null {
        return this.cls.get('userId') || null;
    }

    /**
     * Get user email
     */
    getEmail(): string | undefined {
        return this.cls.get('email');
    }

    /**
     * Get user permissions
     */
    getPermissions(): string[] {
        return this.cls.get('permissions') || [];
    }

    /**
     * Get user roles
     */
    getRoles(): { roleId: string; roleName: string }[] {
        return this.cls.get('roles') || [];
    }

    /**
     * Get menu permissions
     */
    getMenuPermissions(): any[] {
        return this.cls.get('menuPermissions') || [];
    }

    /**
     * Get request ID
     */
    getRequestId(): string | undefined {
        return this.cls.get('requestId');
    }

    /**
     * Get request timestamp
     */
    getTimestamp(): Date | undefined {
        return this.cls.get('timestamp');
    }

    /**
     * Get request path
     */
    getPath(): string | undefined {
        return this.cls.get('path');
    }

    /**
     * Get request method
     */
    getMethod(): string | undefined {
        return this.cls.get('method');
    }

    /**
     * Get entire context store
     */
    getAll(): RequestContextStore {
        return {
            tenantId: this.getTenantIdOrNull() || undefined,
            branchId: this.getBranchId(),
            userId: this.getUserIdOrNull() || undefined,
            email: this.getEmail(),
            permissions: this.getPermissions(),
            roles: this.getRoles(),
            menuPermissions: this.getMenuPermissions(),
            requestId: this.getRequestId(),
            timestamp: this.getTimestamp(),
            path: this.getPath(),
            method: this.getMethod(),
        };
    }

    // =========================================================================
    // UTILITY METHODS
    // =========================================================================

    /**
     * Check if user has a specific permission
     */
    hasPermission(permission: string): boolean {
        const permissions = this.getPermissions();
        return permissions.includes(permission);
    }

    /**
     * Check if user has any of the specified permissions
     */
    hasAnyPermission(...permissions: string[]): boolean {
        const userPermissions = this.getPermissions();
        return permissions.some((p) => userPermissions.includes(p));
    }

    /**
     * Check if user has all of the specified permissions
     */
    hasAllPermissions(...permissions: string[]): boolean {
        const userPermissions = this.getPermissions();
        return permissions.every((p) => userPermissions.includes(p));
    }

    /**
     * Check if user has a specific role
     */
    hasRole(roleName: string): boolean {
        const roles = this.getRoles();
        return roles.some((r) => r.roleName.toUpperCase() === roleName.toUpperCase());
    }

    /**
     * Check if user has any of the specified roles
     */
    hasAnyRole(...roleNames: string[]): boolean {
        const roles = this.getRoles();
        return roleNames.some((roleName) =>
            roles.some((r) => r.roleName.toUpperCase() === roleName.toUpperCase()),
        );
    }

    /**
     * Check if user has menu access
     */
    hasMenuAccess(menuCode: string, action?: 'view' | 'create' | 'edit' | 'delete'): boolean {
        const menuPermissions = this.getMenuPermissions();
        const menu = menuPermissions.find(
            (m) => m.menuCode.toUpperCase() === menuCode.toUpperCase(),
        );

        if (!menu) return false;

        if (!action) return menu.canView;

        const actionMap = {
            view: menu.canView,
            create: menu.canCreate,
            edit: menu.canEdit,
            delete: menu.canDelete,
        };

        return actionMap[action] || false;
    }

    /**
     * Check if context is authenticated (has user ID)
     */
    isAuthenticated(): boolean {
        return !!this.getUserIdOrNull();
    }

    /**
     * Clear all context data
     */
    clear(): void {
        this.cls.set('tenantId', undefined);
        this.cls.set('branchId', undefined);
        this.cls.set('userId', undefined);
        this.cls.set('email', undefined);
        this.cls.set('permissions', undefined);
        this.cls.set('roles', undefined);
        this.cls.set('menuPermissions', undefined);
        this.cls.set('requestId', undefined);
        this.cls.set('timestamp', undefined);
        this.cls.set('path', undefined);
        this.cls.set('method', undefined);
    }
}
