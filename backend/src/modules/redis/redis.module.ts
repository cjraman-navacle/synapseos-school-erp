import { Module, DynamicModule, Global } from '@nestjs/common';
import { RedisService } from './redis.service';
import { RedisModuleOptions } from './interfaces/redis-options.interface';

@Global()
@Module({})
export class RedisModule {
    static register(options: RedisModuleOptions): DynamicModule {
        return {
            module: RedisModule,
            providers: [
                {
                    provide: 'REDIS_OPTIONS',
                    useValue: options,
                },
                RedisService,
            ],
            exports: [RedisService],
        };
    }

    static registerAsync(options: {
        imports?: any[];
        useFactory: (...args: any[]) => Promise<RedisModuleOptions> | RedisModuleOptions;
        inject?: any[];
    }): DynamicModule {
        return {
            module: RedisModule,
            imports: options.imports || [],
            providers: [
                {
                    provide: 'REDIS_OPTIONS',
                    useFactory: options.useFactory,
                    inject: options.inject || [],
                },
                RedisService,
            ],
            exports: [RedisService],
        };
    }
}
