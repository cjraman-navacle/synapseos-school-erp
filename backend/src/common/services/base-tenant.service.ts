import { Injectable } from '@nestjs/common';
import { RequestContextService } from '../services/request-context.service';
import { PermissionService } from '../services/permission.service';
import { TenantRepository } from '../repositories/tenant.repository';

/**
 * BaseTenantService
 * 
 * Base service class that provides automatic context injection and permission checking.
 * All services should extend this class to get automatic tenantId/branchId/userId injection.
 * 
 * @example
 * ```typescript
 * @Injectable()
 * export class EnquiryService extends BaseTenantService<Enquiry, EnquiryRepository> {
 *   constructor(
 *     repository: EnquiryRepository,
 *     context: RequestContextService,
 *     permissionService: PermissionService,
 *   ) {
 *     super(repository, context, permissionService);
 *   }
 * }
 * ```
 */
@Injectable()
export abstract class BaseTenantService<T, R extends TenantRepository<any>> {
    constructor(
        protected readonly repository: R,
        protected readonly context: RequestContextService,
        protected readonly permissionService: PermissionService,
    ) { }

    // =========================================================================
    // FIND OPERATIONS (Automatically filtered by tenantId)
    // =========================================================================

    /**
     * Find all entities
     * Automatically filtered by tenantId
     * 
     * @param permission - Optional permission to check
     * @param filterByBranch - Whether to filter by branchId
     */
    async findAll(permission?: string, filterByBranch: boolean = false): Promise<T[]> {
        if (permission) {
            this.permissionService.requirePermission(permission);
        }

        return this.repository.find({}, filterByBranch);
    }

    /**
     * Find one entity by ID
     * Automatically filtered by tenantId
     * 
     * @param id - Entity ID
     * @param permission - Optional permission to check
     * @param filterByBranch - Whether to filter by branchId
     */
    async findOne(
        id: string,
        permission?: string,
        filterByBranch: boolean = false,
    ): Promise<T | null> {
        if (permission) {
            this.permissionService.requirePermission(permission);
        }

        return this.repository.findById(id, filterByBranch);
    }

    /**
     * Find one entity by ID or fail
     * Automatically filtered by tenantId
     * 
     * @param id - Entity ID
     * @param permission - Optional permission to check
     * @param filterByBranch - Whether to filter by branchId
     */
    async findOneOrFail(
        id: string,
        permission?: string,
        filterByBranch: boolean = false,
    ): Promise<T> {
        if (permission) {
            this.permissionService.requirePermission(permission);
        }

        return this.repository.findByIdOrFail(id, filterByBranch);
    }

    // =========================================================================
    // WRITE OPERATIONS (With automatic context injection and permission checks)
    // =========================================================================

    /**
     * Create a new entity
     * Automatically injects: tenantId, branchId, createdBy
     * 
     * @param data - Entity data
     * @param permission - Required permission
     */
    async create(data: Partial<T>, permission: string): Promise<T> {
        this.permissionService.requirePermission(permission);

        // Context is automatically injected by TenantRepository
        return this.repository.create(data as any);
    }

    /**
     * Update an existing entity
     * Automatically injects: updatedBy
     * Verifies tenant ownership
     * 
     * @param id - Entity ID
     * @param data - Update data
     * @param permission - Required permission
     * @param filterByBranch - Whether to filter by branchId
     */
    async update(
        id: string,
        data: Partial<T>,
        permission: string,
        filterByBranch: boolean = false,
    ): Promise<T> {
        this.permissionService.requirePermission(permission);

        return this.repository.update(id, data as any, undefined, filterByBranch);
    }

    /**
     * Delete an entity (soft delete if supported)
     * Verifies tenant ownership
     * 
     * @param id - Entity ID
     * @param permission - Required permission
     * @param filterByBranch - Whether to filter by branchId
     */
    async delete(
        id: string,
        permission: string,
        filterByBranch: boolean = false,
    ): Promise<void> {
        this.permissionService.requirePermission(permission);

        return this.repository.delete(id, undefined, filterByBranch);
    }

    // =========================================================================
    // UTILITY METHODS
    // =========================================================================

    /**
     * Get current tenant ID from context
     */
    protected getTenantId(): string {
        return this.context.getTenantId();
    }

    /**
     * Get current branch ID from context
     */
    protected getBranchId(): string | null {
        return this.context.getBranchId();
    }

    /**
     * Get current user ID from context
     */
    protected getUserId(): string {
        return this.context.getUserId();
    }

    /**
     * Get current user email from context
     */
    protected getUserEmail(): string | undefined {
        return this.context.getEmail();
    }

    /**
     * Check if user has permission
     */
    protected hasPermission(permission: string): boolean {
        return this.permissionService.hasPermission(permission);
    }

    /**
     * Check if user has role
     */
    protected hasRole(role: string): boolean {
        return this.permissionService.hasRole(role);
    }

    /**
     * Require permission (throws if not present)
     */
    protected requirePermission(permission: string): void {
        this.permissionService.requirePermission(permission);
    }

    /**
     * Require role (throws if not present)
     */
    protected requireRole(role: string): void {
        this.permissionService.requireRole(role);
    }
}
