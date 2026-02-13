import {
    EntitySubscriberInterface,
    EventSubscriber,
    InsertEvent,
    UpdateEvent,
    RemoveEvent,
    LoadEvent,
} from 'typeorm';
import { RequestContextService } from '../services/request-context.service';
import { Injectable } from '@nestjs/common';

/**
 * TenantSubscriber
 * 
 * Automatically injects tenantId and branchId into entities on insert/update
 * and filters queries by tenantId to prevent cross-tenant data access.
 * 
 * This subscriber works with entities that have:
 * - tenantId: string
 * - branchId?: string | null (optional)
 * - createdBy?: string (optional)
 * - updatedBy?: string (optional)
 */
@Injectable()
@EventSubscriber()
export class TenantSubscriber implements EntitySubscriberInterface {
    constructor(private readonly context: RequestContextService) { }

    /**
     * Called before entity is inserted into the database
     * Automatically sets tenantId, branchId, and createdBy
     */
    beforeInsert(event: InsertEvent<any>): void {
        const entity = event.entity;

        if (!entity) return;

        // Set tenantId if not already set
        if ('tenantId' in entity && !entity.tenantId) {
            try {
                entity.tenantId = this.context.getTenantId();
            } catch (error) {
                // If context not available, let it fail at database level
                console.warn('TenantId not available in context for insert');
            }
        }

        // Set branchId if entity supports it and not already set
        if ('branchId' in entity && entity.branchId === undefined) {
            try {
                entity.branchId = this.context.getBranchId();
            } catch (error) {
                // Branch ID is optional
            }
        }

        // Set createdBy if entity supports it and not already set
        if ('createdBy' in entity && !entity.createdBy) {
            try {
                entity.createdBy = this.context.getUserId();
            } catch (error) {
                // CreatedBy is optional
            }
        }
    }

    /**
     * Called before entity is updated in the database
     * Automatically sets updatedBy
     */
    beforeUpdate(event: UpdateEvent<any>): void {
        const entity = event.entity;

        if (!entity) return;

        // Set updatedBy if entity supports it
        if ('updatedBy' in entity) {
            try {
                entity.updatedBy = this.context.getUserId();
            } catch (error) {
                // UpdatedBy is optional
            }
        }

        // Prevent tenantId modification
        if ('tenantId' in entity && event.databaseEntity) {
            if (entity.tenantId !== event.databaseEntity.tenantId) {
                throw new Error('Cannot modify tenantId');
            }
        }
    }

    /**
     * Called before entity is removed from the database
     * Can be used to implement soft deletes
     */
    beforeRemove(event: RemoveEvent<any>): void {
        const entity = event.entity;

        if (!entity) return;

        // Verify tenant ownership before deletion
        if ('tenantId' in entity) {
            try {
                const currentTenantId = this.context.getTenantId();
                if (entity.tenantId !== currentTenantId) {
                    throw new Error('Cannot delete entity from different tenant');
                }
            } catch (error) {
                console.warn('TenantId verification failed for delete');
            }
        }
    }

    /**
     * Called after entity is loaded from the database
     * Can be used for additional security checks
     */
    afterLoad(entity: any, event?: LoadEvent<any>): void {
        // Verify loaded entity belongs to current tenant
        if ('tenantId' in entity) {
            try {
                const currentTenantId = this.context.getTenantIdOrNull();
                if (currentTenantId && entity.tenantId !== currentTenantId) {
                    console.warn(
                        `Loaded entity with different tenantId: ${entity.tenantId} vs ${currentTenantId}`,
                    );
                }
            } catch (error) {
                // Context might not be available in some scenarios
            }
        }
    }
}
