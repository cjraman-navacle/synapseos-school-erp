import {
    Injectable,
    NestInterceptor,
    ExecutionContext,
    CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { LoggerService } from '../logger/logger.service';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
    constructor(private readonly logger: LoggerService) {
        this.logger.setContext('HTTP');
    }

    intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
        const request = context.switchToHttp().getRequest();
        const { method, url, body } = request;
        const correlationId = uuidv4();

        // Add correlation ID to request
        request.correlationId = correlationId;

        const now = Date.now();

        this.logger.log(
            `Incoming Request: ${method} ${url} - CorrelationID: ${correlationId}`,
        );

        return next.handle().pipe(
            tap(() => {
                const response = context.switchToHttp().getResponse();
                const { statusCode } = response;
                const delay = Date.now() - now;

                this.logger.log(
                    `Outgoing Response: ${method} ${url} ${statusCode} - ${delay}ms - CorrelationID: ${correlationId}`,
                );
            }),
        );
    }
}
