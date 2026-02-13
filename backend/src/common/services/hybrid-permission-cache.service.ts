import { Injectable, Logger } from '@nestjs/common';
import { PermissionCacheService } from './permission-cache.service';
import { RedisPermissionCacheService, CachedPermissionData } from './redis-permission-cache.service';

/**
 * HybridPermissionCacheService
 * 
 * Hybrid caching strategy using both in-memory and Redis caches.
 * 
 * Strategy:
 * 1. L1 Cache (In-Memory): Fast, local to each server instance
 * 2. L2 Cache (Redis): Shared across all server instances
 * 
 * Flow:
 * - GET: Check L1 → Check L2 → Database
 * - SET: Write to both L1 and L2
 * - INVALIDATE: Clear both L1 and L2
 * 
 * Benefits:
 * - Ultra-fast L1 cache (< 1ms)
 * - Distributed L2 cache (shared across servers)
 * - Automatic fallback if Redis unavailable
 */
@Injectable()
export class HybridPermissionCacheService {
    private readonly logger = new Logger(HybridPermissionCacheService.name);

    constructor(
        private readonly memoryCache: PermissionCacheService,
        private readonly redisCache: RedisPermissionCacheService,
    ) {
        this.logger.log('Hybrid permission cache initialized (L1: Memory, L2: Redis)');
    }

    /**
     * Get permissions from cache
     * Checks L1 (memory) first, then L2 (Redis)
     * 
     * @param userId - User ID
     * @param tenantId - Tenant ID
     * @returns Cached permission data or null
     */
    async get(userId: string, tenantId: string): Promise<CachedPermissionData | null> {
        // Try L1 cache (in-memory) first
        const memoryResult = this.memoryCache.get(userId, tenantId);
        if (memoryResult) {
            this.logger.debug(`L1 Cache HIT for ${userId}`);
            return memoryResult;
        }

        // Try L2 cache (Redis)
        const redisResult = await this.redisCache.get(userId, tenantId);
        if (redisResult) {
            this.logger.debug(`L2 Cache HIT for ${userId}`);

            // Populate L1 cache for next time
            this.memoryCache.set(userId, tenantId, {
                permissions: redisResult.permissions,
                roles: redisResult.roles,
                menuPermissions: redisResult.menuPermissions,
                hash: redisResult.hash,
            });

            return redisResult;
        }

        this.logger.debug(`Cache MISS (L1 & L2) for ${userId}`);
        return null;
    }

    /**
     * Set permissions in cache
     * Writes to both L1 and L2
     * 
     * @param userId - User ID
     * @param tenantId - Tenant ID
     * @param data - Permission data to cache
     * @param ttl - Optional custom TTL in seconds
     */
    async set(
        userId: string,
        tenantId: string,
        data: Omit<CachedPermissionData, 'cachedAt'>,
        ttl?: number,
    ): Promise<void> {
        // Write to L1 cache (in-memory)
        this.memoryCache.set(userId, tenantId, data, ttl);

        // Write to L2 cache (Redis)
        await this.redisCache.set(userId, tenantId, data, ttl);

        this.logger.debug(`Cached permissions in L1 & L2 for ${userId}`);
    }

    /**
     * Invalidate cache for specific user
     * Clears both L1 and L2
     * 
     * @param userId - User ID
     * @param tenantId - Tenant ID
     */
    async invalidate(userId: string, tenantId: string): Promise<void> {
        // Clear L1 cache
        this.memoryCache.invalidate(userId, tenantId);

        // Clear L2 cache
        await this.redisCache.invalidate(userId, tenantId);

        this.logger.log(`Invalidated L1 & L2 cache for ${userId}`);
    }

    /**
     * Invalidate all cache entries for a tenant
     * Clears both L1 and L2
     * 
     * @param tenantId - Tenant ID
     */
    async invalidateTenant(tenantId: string): Promise<void> {
        // Clear L1 cache
        this.memoryCache.invalidateTenant(tenantId);

        // Clear L2 cache
        await this.redisCache.invalidateTenant(tenantId);

        this.logger.log(`Invalidated L1 & L2 cache for tenant ${tenantId}`);
    }

    /**
     * Clear all cache entries
     * Clears both L1 and L2
     */
    async clear(): Promise<void> {
        // Clear L1 cache
        this.memoryCache.clear();

        // Clear L2 cache
        await this.redisCache.clear();

        this.logger.log('Cleared all L1 & L2 cache entries');
    }

    /**
     * Get cache statistics
     */
    async getStats(): Promise<{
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
        const l1Stats = this.memoryCache.getStats();
        const l2Stats = await this.redisCache.getStats();

        const l1HitRate =
            l1Stats.hits + l1Stats.misses > 0
                ? ((l1Stats.hits / (l1Stats.hits + l1Stats.misses)) * 100).toFixed(2) + '%'
                : '0%';

        return {
            l1: {
                keys: l1Stats.keys,
                hits: l1Stats.hits,
                misses: l1Stats.misses,
                hitRate: l1HitRate,
            },
            l2: l2Stats,
        };
    }

    /**
     * Check if cache has entry
     * Checks both L1 and L2
     * 
     * @param userId - User ID
     * @param tenantId - Tenant ID
     * @returns true if cache has entry
     */
    async has(userId: string, tenantId: string): Promise<boolean> {
        const inMemory = this.memoryCache.has(userId, tenantId);
        if (inMemory) {
            return true;
        }

        return await this.redisCache.has(userId, tenantId);
    }

    /**
     * Get TTL for cache entry
     * Returns TTL from Redis (L2)
     * 
     * @param userId - User ID
     * @param tenantId - Tenant ID
     * @returns TTL in seconds or -1 if not found
     */
    async getTTL(userId: string, tenantId: string): Promise<number> {
        return await this.redisCache.getTTL(userId, tenantId);
    }

    /**
     * Update TTL for cache entry
     * Updates both L1 and L2
     * 
     * @param userId - User ID
     * @param tenantId - Tenant ID
     * @param ttl - New TTL in seconds
     */
    async updateTTL(userId: string, tenantId: string, ttl: number): Promise<boolean> {
        // Update L1
        this.memoryCache.updateTTL(userId, tenantId, ttl);

        // Update L2
        return await this.redisCache.updateTTL(userId, tenantId, ttl);
    }

    /**
     * Check if Redis is connected
     */
    isRedisConnected(): boolean {
        return this.redisCache.isRedisConnected();
    }

    /**
     * Get all cache keys from both L1 and L2
     */
    async getAllKeys(): Promise<{
        l1Keys: string[];
        l2Keys: string[];
    }> {
        return {
            l1Keys: this.memoryCache.getKeys(),
            l2Keys: await this.redisCache.getKeys(),
        };
    }
}
