import { Injectable, Logger } from '@nestjs/common';
import NodeCache = require('node-cache');

/**
 * Cached Permission Data
 */
export interface CachedPermissionData {
    permissions: string[];
    roles: { roleId: string; roleName: string }[];
    menuPermissions: any[];
    hash: string;
    cachedAt: Date;
}

/**
 * PermissionCacheService
 * 
 * In-memory cache for user permissions.
 * Reduces database lookups and improves performance.
 * 
 * Cache Strategy:
 * - TTL: 15 minutes (configurable)
 * - Key: permissions:{tenantId}:{userId}
 * - Invalidation: Manual (when permissions updated)
 */
@Injectable()
export class PermissionCacheService {
    private readonly logger = new Logger(PermissionCacheService.name);
    private readonly cache: NodeCache;

    constructor() {
        // Initialize cache with 15-minute TTL
        this.cache = new NodeCache({
            stdTTL: 900, // 15 minutes in seconds
            checkperiod: 120, // Check for expired keys every 2 minutes
            useClones: false, // Don't clone objects (better performance)
        });

        this.logger.log('Permission cache initialized with 15-minute TTL');
    }

    /**
     * Get permissions from cache
     * 
     * @param userId - User ID
     * @param tenantId - Tenant ID
     * @returns Cached permission data or null
     */
    get(userId: string, tenantId: string): CachedPermissionData | null {
        const key = this.getCacheKey(userId, tenantId);
        const cached = this.cache.get<CachedPermissionData>(key);

        if (cached) {
            this.logger.debug(`Cache HIT for ${key}`);
            return cached;
        }

        this.logger.debug(`Cache MISS for ${key}`);
        return null;
    }

    /**
     * Set permissions in cache
     * 
     * @param userId - User ID
     * @param tenantId - Tenant ID
     * @param data - Permission data to cache
     * @param ttl - Optional custom TTL in seconds
     */
    set(
        userId: string,
        tenantId: string,
        data: Omit<CachedPermissionData, 'cachedAt'>,
        ttl?: number,
    ): void {
        const key = this.getCacheKey(userId, tenantId);
        const cacheData: CachedPermissionData = {
            ...data,
            cachedAt: new Date(),
        };

        const success = this.cache.set(key, cacheData, ttl || 900);

        if (success) {
            this.logger.debug(`Cached permissions for ${key}`);
        } else {
            this.logger.warn(`Failed to cache permissions for ${key}`);
        }
    }

    /**
     * Invalidate cache for specific user
     * 
     * @param userId - User ID
     * @param tenantId - Tenant ID
     */
    invalidate(userId: string, tenantId: string): void {
        const key = this.getCacheKey(userId, tenantId);
        const deleted = this.cache.del(key);

        if (deleted > 0) {
            this.logger.log(`Invalidated cache for ${key}`);
        }
    }

    /**
     * Invalidate all cache entries for a tenant
     * Useful when tenant-wide permission changes occur
     * 
     * @param tenantId - Tenant ID
     */
    invalidateTenant(tenantId: string): void {
        const keys = this.cache.keys();
        const tenantKeys = keys.filter((key) => key.startsWith(`permissions:${tenantId}:`));

        if (tenantKeys.length > 0) {
            this.cache.del(tenantKeys);
            this.logger.log(`Invalidated ${tenantKeys.length} cache entries for tenant ${tenantId}`);
        }
    }

    /**
     * Clear all cache entries
     * Useful for testing or maintenance
     */
    clear(): void {
        this.cache.flushAll();
        this.logger.log('Cleared all permission cache');
    }

    /**
     * Get cache statistics
     */
    getStats(): {
        keys: number;
        hits: number;
        misses: number;
        ksize: number;
        vsize: number;
    } {
        return this.cache.getStats();
    }

    /**
     * Get all cache keys
     * Useful for debugging
     */
    getKeys(): string[] {
        return this.cache.keys();
    }

    /**
     * Generate cache key
     * 
     * @param userId - User ID
     * @param tenantId - Tenant ID
     * @returns Cache key
     */
    private getCacheKey(userId: string, tenantId: string): string {
        return `permissions:${tenantId}:${userId}`;
    }

    /**
     * Check if cache has entry
     * 
     * @param userId - User ID
     * @param tenantId - Tenant ID
     * @returns true if cache has entry
     */
    has(userId: string, tenantId: string): boolean {
        const key = this.getCacheKey(userId, tenantId);
        return this.cache.has(key);
    }

    /**
     * Get TTL for cache entry
     * 
     * @param userId - User ID
     * @param tenantId - Tenant ID
     * @returns TTL in seconds or undefined if not found
     */
    getTTL(userId: string, tenantId: string): number | undefined {
        const key = this.getCacheKey(userId, tenantId);
        return this.cache.getTtl(key);
    }

    /**
     * Update TTL for cache entry
     * 
     * @param userId - User ID
     * @param tenantId - Tenant ID
     * @param ttl - New TTL in seconds
     */
    updateTTL(userId: string, tenantId: string, ttl: number): boolean {
        const key = this.getCacheKey(userId, tenantId);
        return this.cache.ttl(key, ttl);
    }
}
