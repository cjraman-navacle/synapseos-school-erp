import { Global, Module } from '@nestjs/common';
import { ClsModule } from 'nestjs-cls';
import { RequestContextService } from './services/request-context.service';
import { PermissionService } from './services/permission.service';
import { PermissionHashService } from './services/permission-hash.service';
import { PermissionCacheService } from './services/permission-cache.service';
import { RedisPermissionCacheService } from './services/redis-permission-cache.service';
import { HybridPermissionCacheService } from './services/hybrid-permission-cache.service';
import { RequestContextInterceptor } from './interceptors/request-context.interceptor';
import { TenantSubscriber } from './subscribers/tenant.subscriber';

/**
 * CommonModule
 * 
 * Global module that provides request-scoped context management
 * using CLS (Continuation-Local Storage), permission checking services,
 * permission caching and optimization (in-memory + Redis), and automatic tenant filtering.
 * 
 * This module is marked as @Global(), so all services are available
 * throughout the application without needing to import this module
 * in every feature module.
 */
@Global()
@Module({
    imports: [
        ClsModule.forRoot({
            global: true,
            middleware: {
                mount: true,
                generateId: true,
                idGenerator: (req) => req.headers['x-request-id'] || crypto.randomUUID(),
            },
        }),
    ],
    providers: [
        RequestContextService,
        PermissionService,
        PermissionHashService,
        PermissionCacheService,
        RedisPermissionCacheService,
        HybridPermissionCacheService,
        RequestContextInterceptor,
        TenantSubscriber,
    ],
    exports: [
        RequestContextService,
        PermissionService,
        PermissionHashService,
        PermissionCacheService,
        RedisPermissionCacheService,
        HybridPermissionCacheService,
        RequestContextInterceptor,
        TenantSubscriber,
    ],
})
export class CommonModule { }
