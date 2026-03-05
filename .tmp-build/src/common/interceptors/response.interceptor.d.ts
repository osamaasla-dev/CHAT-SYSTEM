import type { CallHandler, ExecutionContext } from '@nestjs/common';
import { NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';
export declare class ResponseInterceptor<T> implements NestInterceptor<T, unknown> {
    intercept(_context: ExecutionContext, next: CallHandler): Observable<unknown>;
}
