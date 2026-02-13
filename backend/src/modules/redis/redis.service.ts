import { Injectable, OnModuleDestroy, Inject } from '@nestjs/common';
import { createClient, RedisClientType } from 'redis';
import { LoggerService } from '../../common/logger/logger.service';

@Injectable()
export class RedisService implements OnModuleDestroy {
    private client: RedisClientType;
    private defaultTTL: number;

    constructor(
        @Inject('REDIS_OPTIONS') private options: any,
        private logger: LoggerService,
    ) {
        this.logger.setContext('RedisService');
        this.defaultTTL = options.ttl || 3600;
        this.initializeClient();
    }

    private async initializeClient() {
        this.client = createClient({
            socket: {
                host: this.options.host,
                port: this.options.port,
            },
            password: this.options.password,
        });

        this.client.on('error', (err) => {
            this.logger.error('Redis Client Error', err);
        });

        this.client.on('connect', () => {
            this.logger.log('Redis Client Connected');
        });

        await this.client.connect();
    }

    async get(key: string): Promise<string | null> {
        try {
            return await this.client.get(key);
        } catch (error) {
            this.logger.error(`Error getting key ${key}`, error);
            return null;
        }
    }

    async set(key: string, value: string, ttl?: number): Promise<void> {
        try {
            await this.client.set(key, value, {
                EX: ttl || this.defaultTTL,
            });
        } catch (error) {
            this.logger.error(`Error setting key ${key}`, error);
        }
    }

    async del(key: string): Promise<void> {
        try {
            await this.client.del(key);
        } catch (error) {
            this.logger.error(`Error deleting key ${key}`, error);
        }
    }

    async exists(key: string): Promise<boolean> {
        try {
            const result = await this.client.exists(key);
            return result === 1;
        } catch (error) {
            this.logger.error(`Error checking existence of key ${key}`, error);
            return false;
        }
    }

    async flushAll(): Promise<void> {
        try {
            await this.client.flushAll();
            this.logger.log('Redis cache flushed');
        } catch (error) {
            this.logger.error('Error flushing Redis cache', error);
        }
    }

    async onModuleDestroy() {
        await this.client.quit();
    }
}
