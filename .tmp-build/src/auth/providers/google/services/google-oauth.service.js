"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var GoogleOAuthService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.GoogleOAuthService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const redis_service_1 = require("src/redis/redis.service");
const google_state_util_1 = require("../utils/google-state.util");
const google_1 = require("../constants/google");
const crypto_hash_1 = require("src/common/utils/crypto-hash");
let GoogleOAuthService = GoogleOAuthService_1 = class GoogleOAuthService {
    configService;
    redisService;
    logger = new common_1.Logger(GoogleOAuthService_1.name);
    constructor(configService, redisService) {
        this.configService = configService;
        this.redisService = redisService;
    }
    async fetchVerifiedProfile(code, state) {
        await this.verifyAndConsumeState(state);
        const googleTokens = await this.exchangeCodeForTokens(code);
        const profile = await this.fetchUserProfile(googleTokens.access_token);
        this.ensureGoogleEmailVerified(profile);
        return profile;
    }
    async verifyAndConsumeState(state) {
        const digest = (0, crypto_hash_1.cryptoHash)(state);
        const key = (0, google_state_util_1.buildGoogleStateKey)(digest);
        const exists = await this.redisService.get(key);
        if (!exists) {
            this.logger.warn('Google state token not found or expired');
            throw new common_1.UnauthorizedException('Invalid or expired Google state token');
        }
        await this.redisService.delete(key);
    }
    async exchangeCodeForTokens(code) {
        const clientId = this.configService.get('GOOGLE_CLIENT_ID');
        const clientSecret = this.configService.get('GOOGLE_CLIENT_SECRET');
        const redirectUri = this.configService.get('GOOGLE_REDIRECT_URI');
        if (!clientId || !clientSecret || !redirectUri) {
            this.logger.warn('Google OAuth configuration is incomplete');
            throw new common_1.BadRequestException('Google OAuth configuration is incomplete');
        }
        const body = new URLSearchParams({
            client_id: clientId,
            client_secret: clientSecret,
            redirect_uri: redirectUri,
            grant_type: 'authorization_code',
            code,
        });
        const response = await fetch(google_1.GOOGLE_TOKEN_ENDPOINT, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: body.toString(),
        });
        const json = (await response.json());
        if (!response.ok) {
            this.logger.warn('Failed to exchange Google authorization code');
            throw new common_1.UnauthorizedException(json?.error_description ??
                'Failed to exchange Google authorization code');
        }
        return json;
    }
    async fetchUserProfile(accessToken) {
        const response = await fetch(google_1.GOOGLE_USERINFO_ENDPOINT, {
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },
        });
        const json = (await response.json());
        if (!response.ok) {
            this.logger.warn('Failed to fetch Google user profile');
            throw new common_1.UnauthorizedException(json?.error?.message ?? 'Failed to fetch Google user profile');
        }
        return json;
    }
    ensureGoogleEmailVerified(profile) {
        if (!profile.email || !profile.email_verified) {
            this.logger.warn('Google account email not verified or missing', profile);
            throw new common_1.UnauthorizedException('Google email is not verified');
        }
    }
};
exports.GoogleOAuthService = GoogleOAuthService;
exports.GoogleOAuthService = GoogleOAuthService = GoogleOAuthService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        redis_service_1.RedisService])
], GoogleOAuthService);
//# sourceMappingURL=google-oauth.service.js.map