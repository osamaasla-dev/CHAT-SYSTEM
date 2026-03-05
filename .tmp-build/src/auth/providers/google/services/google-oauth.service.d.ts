import { ConfigService } from '@nestjs/config';
import { RedisService } from 'src/redis/redis.service';
import type { GoogleUserInfo } from '../types/google.types';
export declare class GoogleOAuthService {
    private readonly configService;
    private readonly redisService;
    private readonly logger;
    constructor(configService: ConfigService, redisService: RedisService);
    fetchVerifiedProfile(code: string, state: string): Promise<GoogleUserInfo>;
    private verifyAndConsumeState;
    private exchangeCodeForTokens;
    private fetchUserProfile;
    private ensureGoogleEmailVerified;
}
