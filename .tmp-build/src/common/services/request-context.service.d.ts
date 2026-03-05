import { Prisma } from '@prisma/client';
export interface RequestContextSnapshot {
    requestId?: string;
    userId?: string | null;
    ip?: string;
    userAgent?: string;
    method?: string;
    path?: string;
    statusCode?: number;
    durationMs?: number;
    requestStartedAt?: number;
    context?: Prisma.InputJsonValue;
}
export declare class RequestContextService {
    private readonly state;
    set<K extends keyof RequestContextSnapshot>(key: K, value: RequestContextSnapshot[K]): void;
    merge(payload: Partial<RequestContextSnapshot>): void;
    get<K extends keyof RequestContextSnapshot>(key: K): RequestContextSnapshot[K];
    snapshot(): RequestContextSnapshot;
}
