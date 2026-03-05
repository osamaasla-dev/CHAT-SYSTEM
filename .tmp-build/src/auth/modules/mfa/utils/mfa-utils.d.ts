import type { FastifyReply } from 'fastify';
import { ConfigService } from '@nestjs/config';
import type { UserPayload } from '../../../types/auth.types';
import { RedisService } from '../../../../redis/redis.service';
import type { RequestContextSnapshot } from '../../../../common/services/request-context.service';
import { RequestWithCookies } from 'src/common/types/request.types';
export declare const MFA_TOKEN_COOKIE = "mfa_token";
export declare const MFA_TEMP_SESSION_COOKIE = "temp_session_id";
export declare const buildChallengeKey: (digest: string) => string;
export declare const buildUserPointerKey: (userId: string) => string;
export declare const generateNumericCode: (length?: number) => string;
export interface MfaChallengeRecord {
    userId: string;
    codeDigest: string;
    createdAt: string;
    expiresAt: string;
}
export interface MfaTempSessionPayload extends UserPayload {
    loginRateLimitKey: string;
    sessionContext: RequestContextSnapshot;
}
export interface ResolvedTempSessionPayload {
    payload: MfaTempSessionPayload;
    hashedTempSessionId: string;
    tempSessionId: string;
}
interface TempSessionResolutionParams {
    request: RequestWithCookies;
    redisService: RedisService;
}
export declare const resolveTempSessionPayload: ({ request, redisService, }: TempSessionResolutionParams) => Promise<ResolvedTempSessionPayload>;
export declare const deleteExistingChallengeForUser: (redisService: RedisService, userId: string) => Promise<void>;
export declare const setCookie: (key: string, token: string, response: FastifyReply, configService: ConfigService, maxAge?: number) => void;
export declare const clearCookie: (key: string, response: FastifyReply, configService: ConfigService) => void;
export {};
