import { NestMiddleware } from '@nestjs/common';
import type { FastifyRequest, FastifyReply, HookHandlerDoneFunction } from 'fastify';
import { RequestContextService } from '../services/request-context.service';
type FastifyRequestWithContext = FastifyRequest & {
    requestId?: string;
    startTime?: number;
};
export declare class RequestContextMiddleware implements NestMiddleware {
    private readonly requestContext;
    constructor(requestContext: RequestContextService);
    use(req: FastifyRequestWithContext, res: FastifyReply, next: HookHandlerDoneFunction): void;
}
export {};
