import { Repository, FindOptionsWhere, FindManyOptions, FindOneOptions, DeepPartial } from 'typeorm';
import { RequestContextService } from '../services/request-context.service';
import { PermissionService } from '../services/permission.service';
import { ForbiddenException, NotFoundException } from '@nestjs/common';

/**
 * Base Entity Interface
 * All entities using TenantRepository should implement this
 */
export interface TenantEntity {
    tenantId: string;
    branchId?: string | null;
    createdBy?: string;
    updatedBy?: string;
    deletedAt?: Date | null;
}

/**
 * TenantRepository
 * 
 * Base repository class that automatically filters all queries by tenantId
 * and optionally by branchId. Prevents cross-tenant data access.
 * 
 * @example
 * ```typescript
 * @Injectable()
 * export class EnquiryRepository extends TenantRepository<Enquiry> {
 *   constructor(
 *     @InjectRepository(Enquiry)
 *     repository: Repository<Enquiry>,
 *     context: RequestContextService,
 *     permissionService: PermissionService,
 *   ) {
 *     super(repository, context, permissionService);
 *   }
 * }
 * ```
 */
export class TenantRepository<T extends TenantEntity> {
    constructor(
        protected readonly repository: Repository<T>,
        protected readonly context: RequestContextService,
        protected readonly permissionService: PermissionService,
    ) { }

    /**
     * Get base where clause with tenantId filter
     * Automatically adds tenantId from context
     */
    protected getBaseWhere(): FindOptionsWhere<T> {
        const tenantId = this.context.getTenantId();
        return { tenantId } as FindOptionsWhere<T>;
    }

    /**
     * Get where clause with tenantId and optional branchId filter
     * 
     * @param filterByBranch - Whether to filter by branchId
     */
    protected getWhereWithBranch(filterByBranch: boolean = false): FindOptionsWhere<T> {
        const where = this.getBaseWhere();

        if (filterByBranch) {
            const branchId = this.context.getBranchId();
            if (branchId) {
                (where as any).branchId = branchId;
            }
        }

        return where;
    }

    /**
     * Merge user-provided where clause with tenant filter
     */
    protected mergeWhere(
        userWhere?: FindOptionsWhere<T> | FindOptionsWhere<T>[],
        filterByBranch: boolean = false,
    ): FindOptionsWhere<T> | FindOptionsWhere<T>[] {
        const baseWhere = this.getWhereWithBranch(filterByBranch);

        if (!userWhere) {
            return baseWhere;
        }

        if (Array.isArray(userWhere)) {
            return userWhere.map((w) => ({ ...baseWhere, ...w }));
        }

        return { ...baseWhere, ...userWhere };
    }

    // =========================================================================
    // FIND OPERATIONS (Automatically filtered by tenantId)
    // =========================================================================

    /**
     * Find all entities (filtered by tenantId)
     * 
     * @param options - Find options
     * @param filterByBranch - Whether to filter by branchId
     */
    async find(options?: FindManyOptions<T>, filterByBranch: boolean = false): Promise<T[]> {
        const mergedOptions = {
            ...options,
            where: this.mergeWhere(options?.where, filterByBranch),
        };

        return this.repository.find(mergedOptions);
    }

    /**
     * Find one entity (filtered by tenantId)
     * 
     * @param options - Find options
     * @param filterByBranch - Whether to filter by branchId
     */
    async findOne(
        options: FindOneOptions<T>,
        filterByBranch: boolean = false,
    ): Promise<T | null> {
        const mergedOptions = {
            ...options,
            where: this.mergeWhere(options.where, filterByBranch),
        };

        return this.repository.findOne(mergedOptions);
    }

    /**
     * Find one entity or fail (filtered by tenantId)
     * 
     * @param options - Find options
     * @param filterByBranch - Whether to filter by branchId
     * @throws NotFoundException if entity not found
     */
    async findOneOrFail(
        options: FindOneOptions<T>,
        filterByBranch: boolean = false,
    ): Promise<T> {
        const entity = await this.findOne(options, filterByBranch);

        if (!entity) {
            throw new NotFoundException('Entity not found');
        }

        return entity;
    }

    /**
     * Find by ID (filtered by tenantId)
     * 
     * @param id - Entity ID
     * @param filterByBranch - Whether to filter by branchId
     */
    async findById(id: string, filterByBranch: boolean = false): Promise<T | null> {
        return this.findOne({ where: { id } as any }, filterByBranch);
    }

    /**
     * Find by ID or fail (filtered by tenantId)
     * 
     * @param id - Entity ID
     * @param filterByBranch - Whether to filter by branchId
     * @throws NotFoundException if entity not found
     */
    async findByIdOrFail(id: string, filterByBranch: boolean = false): Promise<T> {
        const entity = await this.findById(id, filterByBranch);

        if (!entity) {
            throw new NotFoundException(`Entity with ID ${id} not found`);
        }

        return entity;
    }

    /**
     * Count entities (filtered by tenantId)
     * 
     * @param options - Find options
     * @param filterByBranch - Whether to filter by branchId
     */
    async count(options?: FindManyOptions<T>, filterByBranch: boolean = false): Promise<number> {
        const mergedOptions = {
            ...options,
            where: this.mergeWhere(options?.where, filterByBranch),
        };

        return this.repository.count(mergedOptions);
    }

    /**
     * Check if entity exists (filtered by tenantId)
     * 
     * @param options - Find options
     * @param filterByBranch - Whether to filter by branchId
     */
    async exists(options: FindOneOptions<T>, filterByBranch: boolean = false): Promise<boolean> {
        const count = await this.count({ where: options.where } as any, filterByBranch);
        return count > 0;
    }

    // =========================================================================
    // WRITE OPERATIONS (With permission checks)
    // =========================================================================

    /**
     * Create and save a new entity
     * Automatically sets tenantId, branchId, and createdBy
     * 
     * @param data - Entity data
     * @param permission - Required permission (optional)
     */
    async create(data: DeepPartial<T>, permission?: string): Promise<T> {
        // Check permission if provided
        if (permission) {
            this.permissionService.requirePermission(permission);
        }

        // Auto-inject tenantId, branchId, createdBy
        const tenantId = this.context.getTenantId();
        const branchId = this.context.getBranchId();
        const createdBy = this.context.getUserId();

        const entity = this.repository.create({
            ...data,
            tenantId,
            branchId,
            createdBy,
        } as DeepPartial<T>);

        return this.repository.save(entity);
    }

    /**
     * Update an existing entity
     * Automatically sets updatedBy
     * Verifies entity belongs to current tenant
     * 
     * @param id - Entity ID
     * @param data - Update data
     * @param permission - Required permission (optional)
     * @param filterByBranch - Whether to filter by branchId
     */
    async update(
        id: string,
        data: DeepPartial<T>,
        permission?: string,
        filterByBranch: boolean = false,
    ): Promise<T> {
        // Check permission if provided
        if (permission) {
            this.permissionService.requirePermission(permission);
        }

        // Find entity (ensures it belongs to current tenant)
        const entity = await this.findByIdOrFail(id, filterByBranch);

        // Auto-inject updatedBy
        const updatedBy = this.context.getUserId();

        // Merge data
        const updatedEntity = this.repository.merge(entity, {
            ...data,
            updatedBy,
        } as DeepPartial<T>);

        return this.repository.save(updatedEntity);
    }

    /**
     * Delete an entity (soft delete if supported)
     * Verifies entity belongs to current tenant
     * 
     * @param id - Entity ID
     * @param permission - Required permission (optional)
     * @param filterByBranch - Whether to filter by branchId
     */
    async delete(
        id: string,
        permission?: string,
        filterByBranch: boolean = false,
    ): Promise<void> {
        // Check permission if provided
        if (permission) {
            this.permissionService.requirePermission(permission);
        }

        // Find entity (ensures it belongs to current tenant)
        const entity = await this.findByIdOrFail(id, filterByBranch);

        // Soft delete if supported
        if ('deletedAt' in entity) {
            const updatedBy = this.context.getUserId();
            await this.repository.save({
                ...entity,
                deletedAt: new Date(),
                updatedBy,
            } as any);
        } else {
            // Hard delete
            await this.repository.remove(entity);
        }
    }

    /**
     * Hard delete an entity (bypasses soft delete)
     * Verifies entity belongs to current tenant
     * 
     * @param id - Entity ID
     * @param permission - Required permission (optional)
     * @param filterByBranch - Whether to filter by branchId
     */
    async hardDelete(
        id: string,
        permission?: string,
        filterByBranch: boolean = false,
    ): Promise<void> {
        // Check permission if provided
        if (permission) {
            this.permissionService.requirePermission(permission);
        }

        // Find entity (ensures it belongs to current tenant)
        const entity = await this.findByIdOrFail(id, filterByBranch);

        // Hard delete
        await this.repository.remove(entity);
    }

    /**
     * Restore a soft-deleted entity
     * Verifies entity belongs to current tenant
     * 
     * @param id - Entity ID
     * @param permission - Required permission (optional)
     * @param filterByBranch - Whether to filter by branchId
     */
    async restore(
        id: string,
        permission?: string,
        filterByBranch: boolean = false,
    ): Promise<T> {
        // Check permission if provided
        if (permission) {
            this.permissionService.requirePermission(permission);
        }

        // Find entity including soft-deleted
        const entity = await this.findOne(
            {
                where: { id } as any,
                withDeleted: true,
            } as FindOneOptions<T>,
            filterByBranch,
        );

        if (!entity) {
            throw new NotFoundException(`Entity with ID ${id} not found`);
        }

        if ('deletedAt' in entity) {
            const updatedBy = this.context.getUserId();
            return this.repository.save({
                ...entity,
                deletedAt: null,
                updatedBy,
            } as any);
        }

        return entity;
    }

    // =========================================================================
    // BULK OPERATIONS
    // =========================================================================

    /**
     * Create multiple entities
     * Automatically sets tenantId, branchId, and createdBy for all
     * 
     * @param dataArray - Array of entity data
     * @param permission - Required permission (optional)
     */
    async createMany(dataArray: DeepPartial<T>[], permission?: string): Promise<T[]> {
        // Check permission if provided
        if (permission) {
            this.permissionService.requirePermission(permission);
        }

        const tenantId = this.context.getTenantId();
        const branchId = this.context.getBranchId();
        const createdBy = this.context.getUserId();

        const entities = dataArray.map((data) =>
            this.repository.create({
                ...data,
                tenantId,
                branchId,
                createdBy,
            } as DeepPartial<T>),
        );

        return this.repository.save(entities);
    }

    /**
     * Delete multiple entities
     * Verifies all entities belong to current tenant
     * 
     * @param ids - Array of entity IDs
     * @param permission - Required permission (optional)
     * @param filterByBranch - Whether to filter by branchId
     */
    async deleteMany(
        ids: string[],
        permission?: string,
        filterByBranch: boolean = false,
    ): Promise<void> {
        // Check permission if provided
        if (permission) {
            this.permissionService.requirePermission(permission);
        }

        // Find all entities (ensures they belong to current tenant)
        const entities = await this.find(
            { where: { id: { $in: ids } } as any },
            filterByBranch,
        );

        if (entities.length !== ids.length) {
            throw new NotFoundException('Some entities not found');
        }

        // Soft delete if supported
        if (entities.length > 0 && 'deletedAt' in entities[0]) {
            const updatedBy = this.context.getUserId();
            const updatedEntities = entities.map((entity) => ({
                ...entity,
                deletedAt: new Date(),
                updatedBy,
            }));
            await this.repository.save(updatedEntities as any);
        } else {
            // Hard delete
            await this.repository.remove(entities);
        }
    }

    // =========================================================================
    // QUERY BUILDER (With automatic tenant filtering)
    // =========================================================================

    /**
     * Create a query builder with automatic tenant filtering
     * 
     * @param alias - Table alias
     * @param filterByBranch - Whether to filter by branchId
     */
    createQueryBuilder(alias: string, filterByBranch: boolean = false) {
        const tenantId = this.context.getTenantId();
        const qb = this.repository.createQueryBuilder(alias);

        // Add tenant filter
        qb.andWhere(`${alias}.tenantId = :tenantId`, { tenantId });

        // Add branch filter if requested
        if (filterByBranch) {
            const branchId = this.context.getBranchId();
            if (branchId) {
                qb.andWhere(`${alias}.branchId = :branchId`, { branchId });
            }
        }

        // Exclude soft-deleted by default
        qb.andWhere(`${alias}.deletedAt IS NULL`);

        return qb;
    }

    // =========================================================================
    // UTILITY METHODS
    // =========================================================================

    /**
     * Get the underlying TypeORM repository
     * Use with caution - bypasses automatic filtering!
     */
    getRepository(): Repository<T> {
        return this.repository;
    }

    /**
     * Verify entity belongs to current tenant
     * 
     * @param entity - Entity to verify
     * @throws ForbiddenException if entity belongs to different tenant
     */
    protected verifyTenantOwnership(entity: T): void {
        const currentTenantId = this.context.getTenantId();

        if (entity.tenantId !== currentTenantId) {
            throw new ForbiddenException('Access denied: Entity belongs to different tenant');
        }
    }

    /**
     * Verify entity belongs to current branch
     * 
     * @param entity - Entity to verify
     * @throws ForbiddenException if entity belongs to different branch
     */
    protected verifyBranchOwnership(entity: T): void {
        const currentBranchId = this.context.getBranchId();

        if (currentBranchId && entity.branchId !== currentBranchId) {
            throw new ForbiddenException('Access denied: Entity belongs to different branch');
        }
    }
}
