import { CallHandler, ExecutionContext, NestInterceptor } from '@nestjs/common';
import type { Observable } from 'rxjs';
import { RequestContextService } from '../services/request-context.service';
export declare class RequestContextInterceptor implements NestInterceptor {
    private readonly requestContext;
    constructor(requestContext: RequestContextService);
    intercept(context: ExecutionContext, next: CallHandler): Observable<unknown>;
}
