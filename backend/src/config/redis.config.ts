import { ConfigService } from '@nestjs/config';
import { RedisModuleOptions } from '../modules/redis/interfaces/redis-options.interface';

export const redisConfig = (
    configService: ConfigService,
): RedisModuleOptions => ({
    host: configService.get('REDIS_HOST', 'localhost'),
    port: configService.get('REDIS_PORT', 6379),
    password: configService.get('REDIS_PASSWORD'),
    ttl: configService.get('REDIS_TTL', 3600),
});
