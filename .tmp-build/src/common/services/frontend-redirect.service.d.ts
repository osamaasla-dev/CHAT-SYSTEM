import type { FastifyReply } from 'fastify';
export declare class FrontendRedirectService {
    private readonly logger;
    redirect(response: FastifyReply, baseUrl: string | undefined, status?: string): void;
}
