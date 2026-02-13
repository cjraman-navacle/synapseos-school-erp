import { Injectable, Logger } from '@nestjs/common';
import { HybridPermissionCacheService } from './hybrid-permission-cache.service';
import { PermissionHashService } from './permission-hash.service';
import { UserAuthorizationService } from '../../modules/user/user-authorization.service';

/**
 * PermissionLoaderService
 * 
 * Loads user permissions with hybrid caching strategy (L1: Memory, L2: Redis).
 * 
 * Loading Strategy:
 * 1. Check L1 cache (in-memory)
 * 2. Check L2 cache (Redis)
 * 3. If cache miss, load from database
 * 4. Cache the result in both L1 and L2
 * 5. Return permissions
 */
@Injectable()
export class PermissionLoaderService {
    private readonly logger = new Logger(PermissionLoaderService.name);

    constructor(
        private readonly cacheService: HybridPermissionCacheService,
        private readonly hashService: PermissionHashService,
        private readonly authorizationService: UserAuthorizationService,
    ) { }

    /**
     * Load permissions for user
     * Uses hybrid cache (L1 + L2) if available, otherwise loads from database
     * 
     * @param userId - User ID
     * @param tenantId - Tenant ID
     * @returns Permission data
     */
    async loadPermissions(
        userId: string,
        tenantId: string,
    ): Promise<{
        permissions: string[];
        roles: { roleId: string; roleName: string }[];
        menuPermissions: any[];
        hash: string;
    }> {
        // Try cache first (L1 then L2)
        const cached = await this.cacheService.get(userId, tenantId);

        if (cached) {
            this.logger.debug(`Loaded permissions from cache for user ${userId}`);
            return {
                permissions: cached.permissions,
                roles: cached.roles,
                menuPermissions: cached.menuPermissions,
                hash: cached.hash,
            };
        }

        // Cache miss - load from database
        this.logger.debug(`Loading permissions from database for user ${userId}`);
        const authData = await this.authorizationService.getUserAuthorizationData(
            tenantId,
            userId,
        );

        // Generate hash
        const hash = this.hashService.generateHash(
            authData.permissions,
            authData.roles,
            authData.menuPermissions,
        );

        // Cache the result in both L1 and L2
        await this.cacheService.set(userId, tenantId, {
            permissions: authData.permissions,
            roles: authData.roles,
            menuPermissions: authData.menuPermissions,
            hash,
        });

        return {
            permissions: authData.permissions,
            roles: authData.roles,
            menuPermissions: authData.menuPermissions,
            hash,
        };
    }

    /**
     * Verify if permission hash is still valid
     * If hash mismatch, permissions have been updated
     * 
     * @param userId - User ID
     * @param tenantId - Tenant ID
     * @param tokenHash - Hash from JWT token
     * @returns true if hash is valid, false if permissions updated
     */
    async verifyPermissionHash(
        userId: string,
        tenantId: string,
        tokenHash: string,
    ): Promise<boolean> {
        // Load current permissions (from cache or DB)
        const current = await this.loadPermissions(userId, tenantId);

        // Compare hashes
        const isValid = current.hash === tokenHash;

        if (!isValid) {
            this.logger.warn(
                `Permission hash mismatch for user ${userId}. ` +
                `Token hash: ${tokenHash}, Current hash: ${current.hash}`,
            );
        }

        return isValid;
    }

    /**
     * Invalidate cache for user
     * Call this when user permissions are updated
     * Clears both L1 and L2 cache
     * 
     * @param userId - User ID
     * @param tenantId - Tenant ID
     */
    async invalidateUserPermissions(userId: string, tenantId: string): Promise<void> {
        await this.cacheService.invalidate(userId, tenantId);
        this.logger.log(`Invalidated permissions cache (L1 & L2) for user ${userId}`);
    }

    /**
     * Invalidate cache for entire tenant
     * Call this when tenant-wide permission changes occur
     * Clears both L1 and L2 cache
     * 
     * @param tenantId - Tenant ID
     */
    async invalidateTenantPermissions(tenantId: string): Promise<void> {
        await this.cacheService.invalidateTenant(tenantId);
        this.logger.log(`Invalidated permissions cache (L1 & L2) for tenant ${tenantId}`);
    }

    /**
     * Reload permissions for user
     * Forces database load and cache update
     * 
     * @param userId - User ID
     * @param tenantId - Tenant ID
     * @returns Updated permission data
     */
    async reloadPermissions(
        userId: string,
        tenantId: string,
    ): Promise<{
        permissions: string[];
        roles: { roleId: string; roleName: string }[];
        menuPermissions: any[];
        hash: string;
    }> {
        // Invalidate cache first
        await this.invalidateUserPermissions(userId, tenantId);

        // Load fresh from database
        return this.loadPermissions(userId, tenantId);
    }

    /**
     * Get cache statistics
     * Returns stats from both L1 and L2 caches
     */
    async getCacheStats(): Promise<{
        l1: {
            keys: number;
            hits: number;
            misses: number;
            hitRate: string;
        };
        l2: {
            connected: boolean;
            totalKeys: number;
            memoryUsage: string;
            uptime: number;
        };
    }> {
        return await this.cacheService.getStats();
    }

    /**
     * Check if Redis is connected
     */
    isRedisConnected(): boolean {
        return this.cacheService.isRedisConnected();
    }
}
