import {
    Injectable,
    NestInterceptor,
    ExecutionContext,
    CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { RequestContextService } from '../services/request-context.service';
import { v4 as uuidv4 } from 'uuid';

/**
 * RequestContextInterceptor
 * 
 * Populates the request context with user data from JWT authentication
 * and request metadata. This interceptor should be applied globally or
 * to routes that require context population.
 * 
 * The interceptor extracts:
 * - User authentication data (tenant, branch, user ID, email)
 * - User authorization data (permissions, roles, menu permissions)
 * - Request metadata (request ID, timestamp, path, method)
 * 
 * @example
 * ```typescript
 * // In main.ts or app.module.ts
 * app.useGlobalInterceptors(new RequestContextInterceptor(contextService));
 * ```
 */
@Injectable()
export class RequestContextInterceptor implements NestInterceptor {
    constructor(private readonly contextService: RequestContextService) { }

    intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
        const request = context.switchToHttp().getRequest();
        const user = request.user;

        // Generate request ID if not present
        const requestId = request.headers['x-request-id'] || uuidv4();

        // Set request metadata
        this.contextService.setRequestMetadata({
            requestId,
            timestamp: new Date(),
            path: request.url,
            method: request.method,
        });

        // If user is authenticated, populate user context
        if (user) {
            this.contextService.setUserContext({
                tenantId: user.tenantId,
                branchId: user.branchId,
                userId: user.userId,
                email: user.email,
                permissions: user.permissions || [],
                roles: user.roles || [],
                menuPermissions: user.menuPermissions || [],
            });
        }

        // Add request ID to response headers
        const response = context.switchToHttp().getResponse();
        response.setHeader('X-Request-ID', requestId);

        return next.handle();
    }
}
