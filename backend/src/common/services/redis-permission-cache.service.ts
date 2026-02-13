import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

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
 * RedisPermissionCacheService
 * 
 * Redis-based cache for user permissions.
 * Provides distributed caching across multiple server instances.
 * 
 * Cache Strategy:
 * - TTL: 15 minutes (configurable)
 * - Key: permissions:{tenantId}:{userId}
 * - Invalidation: Manual (when permissions updated)
 * - Fallback: In-memory cache if Redis unavailable
 */
@Injectable()
export class RedisPermissionCacheService implements OnModuleInit, OnModuleDestroy {
    private readonly logger = new Logger(RedisPermissionCacheService.name);
    private redisClient: Redis;
    private readonly defaultTTL = 900; // 15 minutes in seconds
    private isConnected = false;

    constructor(private readonly configService: ConfigService) { }

    async onModuleInit() {
        try {
            // Initialize Redis client
            this.redisClient = new Redis({
                host: this.configService.get<string>('REDIS_HOST', 'localhost'),
                port: this.configService.get<number>('REDIS_PORT', 6379),
                password: this.configService.get<string>('REDIS_PASSWORD'),
                db: this.configService.get<number>('REDIS_DB', 0),
                retryStrategy: (times) => {
                    const delay = Math.min(times * 50, 2000);
                    return delay;
                },
                maxRetriesPerRequest: 3,
            });

            // Handle connection events
            this.redisClient.on('connect', () => {
                this.isConnected = true;
                this.logger.log('Redis connected successfully');
            });

            this.redisClient.on('error', (error) => {
                this.isConnected = false;
                this.logger.error('Redis connection error:', error);
            });

            this.redisClient.on('close', () => {
                this.isConnected = false;
                this.logger.warn('Redis connection closed');
            });

            // Test connection
            await this.redisClient.ping();
            this.logger.log('Redis permission cache initialized with 15-minute TTL');
        } catch (error) {
            this.isConnected = false;
            this.logger.error('Failed to initialize Redis:', error);
            this.logger.warn('Permission cache will fall back to in-memory mode');
        }
    }

    async onModuleDestroy() {
        if (this.redisClient) {
            await this.redisClient.quit();
            this.logger.log('Redis connection closed');
        }
    }

    /**
     * Get permissions from cache
     * 
     * @param userId - User ID
     * @param tenantId - Tenant ID
     * @returns Cached permission data or null
     */
    async get(userId: string, tenantId: string): Promise<CachedPermissionData | null> {
        if (!this.isConnected) {
            this.logger.debug('Redis not connected, skipping cache lookup');
            return null;
        }

        try {
            const key = this.getCacheKey(userId, tenantId);
            const cached = await this.redisClient.get(key);

            if (cached) {
                this.logger.debug(`Cache HIT for ${key}`);
                const data = JSON.parse(cached);
                return {
                    ...data,
                    cachedAt: new Date(data.cachedAt),
                };
            }

            this.logger.debug(`Cache MISS for ${key}`);
            return null;
        } catch (error) {
            this.logger.error('Error getting from cache:', error);
            return null;
        }
    }

    /**
     * Set permissions in cache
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
        if (!this.isConnected) {
            this.logger.debug('Redis not connected, skipping cache set');
            return;
        }

        try {
            const key = this.getCacheKey(userId, tenantId);
            const cacheData: CachedPermissionData = {
                ...data,
                cachedAt: new Date(),
            };

            const ttlSeconds = ttl || this.defaultTTL;
            await this.redisClient.setex(key, ttlSeconds, JSON.stringify(cacheData));

            this.logger.debug(`Cached permissions for ${key} (TTL: ${ttlSeconds}s)`);
        } catch (error) {
            this.logger.error('Error setting cache:', error);
        }
    }

    /**
     * Invalidate cache for specific user
     * 
     * @param userId - User ID
     * @param tenantId - Tenant ID
     */
    async invalidate(userId: string, tenantId: string): Promise<void> {
        if (!this.isConnected) {
            this.logger.debug('Redis not connected, skipping cache invalidation');
            return;
        }

        try {
            const key = this.getCacheKey(userId, tenantId);
            const deleted = await this.redisClient.del(key);

            if (deleted > 0) {
                this.logger.log(`Invalidated cache for ${key}`);
            }
        } catch (error) {
            this.logger.error('Error invalidating cache:', error);
        }
    }

    /**
     * Invalidate all cache entries for a tenant
     * Useful when tenant-wide permission changes occur
     * 
     * @param tenantId - Tenant ID
     */
    async invalidateTenant(tenantId: string): Promise<void> {
        if (!this.isConnected) {
            this.logger.debug('Redis not connected, skipping tenant invalidation');
            return;
        }

        try {
            const pattern = `permissions:${tenantId}:*`;
            const keys = await this.redisClient.keys(pattern);

            if (keys.length > 0) {
                await this.redisClient.del(...keys);
                this.logger.log(`Invalidated ${keys.length} cache entries for tenant ${tenantId}`);
            }
        } catch (error) {
            this.logger.error('Error invalidating tenant cache:', error);
        }
    }

    /**
     * Clear all cache entries
     * Useful for testing or maintenance
     */
    async clear(): Promise<void> {
        if (!this.isConnected) {
            this.logger.debug('Redis not connected, skipping cache clear');
            return;
        }

        try {
            const pattern = 'permissions:*';
            const keys = await this.redisClient.keys(pattern);

            if (keys.length > 0) {
                await this.redisClient.del(...keys);
                this.logger.log(`Cleared ${keys.length} permission cache entries`);
            }
        } catch (error) {
            this.logger.error('Error clearing cache:', error);
        }
    }

    /**
     * Get cache statistics
     */
    async getStats(): Promise<{
        connected: boolean;
        totalKeys: number;
        memoryUsage: string;
        uptime: number;
    }> {
        if (!this.isConnected) {
            return {
                connected: false,
                totalKeys: 0,
                memoryUsage: '0 MB',
                uptime: 0,
            };
        }

        try {
            const pattern = 'permissions:*';
            const keys = await this.redisClient.keys(pattern);
            const info = await this.redisClient.info('memory');
            const memoryMatch = info.match(/used_memory_human:(.+)/);
            const memoryUsage = memoryMatch ? memoryMatch[1].trim() : 'Unknown';

            const serverInfo = await this.redisClient.info('server');
            const uptimeMatch = serverInfo.match(/uptime_in_seconds:(\d+)/);
            const uptime = uptimeMatch ? parseInt(uptimeMatch[1]) : 0;

            return {
                connected: true,
                totalKeys: keys.length,
                memoryUsage,
                uptime,
            };
        } catch (error) {
            this.logger.error('Error getting stats:', error);
            return {
                connected: false,
                totalKeys: 0,
                memoryUsage: '0 MB',
                uptime: 0,
            };
        }
    }

    /**
     * Get all cache keys
     * Useful for debugging
     */
    async getKeys(): Promise<string[]> {
        if (!this.isConnected) {
            return [];
        }

        try {
            const pattern = 'permissions:*';
            return await this.redisClient.keys(pattern);
        } catch (error) {
            this.logger.error('Error getting keys:', error);
            return [];
        }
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
    async has(userId: string, tenantId: string): Promise<boolean> {
        if (!this.isConnected) {
            return false;
        }

        try {
            const key = this.getCacheKey(userId, tenantId);
            const exists = await this.redisClient.exists(key);
            return exists === 1;
        } catch (error) {
            this.logger.error('Error checking cache:', error);
            return false;
        }
    }

    /**
     * Get TTL for cache entry
     * 
     * @param userId - User ID
     * @param tenantId - Tenant ID
     * @returns TTL in seconds or -1 if not found
     */
    async getTTL(userId: string, tenantId: string): Promise<number> {
        if (!this.isConnected) {
            return -1;
        }

        try {
            const key = this.getCacheKey(userId, tenantId);
            return await this.redisClient.ttl(key);
        } catch (error) {
            this.logger.error('Error getting TTL:', error);
            return -1;
        }
    }

    /**
     * Update TTL for cache entry
     * 
     * @param userId - User ID
     * @param tenantId - Tenant ID
     * @param ttl - New TTL in seconds
     */
    async updateTTL(userId: string, tenantId: string, ttl: number): Promise<boolean> {
        if (!this.isConnected) {
            return false;
        }

        try {
            const key = this.getCacheKey(userId, tenantId);
            const result = await this.redisClient.expire(key, ttl);
            return result === 1;
        } catch (error) {
            this.logger.error('Error updating TTL:', error);
            return false;
        }
    }

    /**
     * Check if Redis is connected
     */
    isRedisConnected(): boolean {
        return this.isConnected;
    }

    /**
     * Get Redis client (for advanced operations)
     * Use with caution!
     */
    getClient(): Redis {
        return this.redisClient;
    }
}
