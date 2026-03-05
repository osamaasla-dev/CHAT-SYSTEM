import { PrismaService } from '../prisma/prisma.service';
import { LogLevel, Prisma } from '@prisma/client';
import { RequestContextService } from '../common/services/request-context.service';
export interface LogEventOptions {
    userId?: string | null;
    type: string;
    level?: LogLevel;
    ip?: string;
    userAgent?: string;
    requestId?: string;
    method?: string;
    path?: string;
    statusCode?: number;
    durationMs?: number;
    context?: Prisma.InputJsonValue;
}
export declare class LoggingService {
    private readonly prisma;
    private readonly requestContext;
    private readonly logger;
    constructor(prisma: PrismaService, requestContext: RequestContextService);
    logEvent(options: LogEventOptions): Promise<void>;
}
