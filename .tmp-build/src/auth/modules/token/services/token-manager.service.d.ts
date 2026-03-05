import { ConfigService } from '@nestjs/config';
import type { FastifyReply } from 'fastify';
import { AccessTokenService } from './access-token.service';
import { RefreshTokenService } from './refresh-token.service';
export interface TokenPair {
    access_token: string;
    refresh_token: string;
}
export declare class TokenManagerService {
    private readonly accessTokenService;
    private readonly refreshTokenService;
    private readonly config;
    constructor(accessTokenService: AccessTokenService, refreshTokenService: RefreshTokenService, config: ConfigService);
    generateTokens(user: {
        id: string;
        email: string;
        role: string;
    }, session: {
        id: string;
        refreshVersion: number;
    }): TokenPair;
    setTokenCookies(tokens: TokenPair, response: FastifyReply): void;
}
