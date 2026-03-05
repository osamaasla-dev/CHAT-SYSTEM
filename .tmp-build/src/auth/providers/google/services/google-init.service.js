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
var GoogleInitService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.GoogleInitService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const redis_service_1 = require("src/redis/redis.service");
const google_1 = require("../constants/google");
const google_state_util_1 = require("../utils/google-state.util");
const crypto_hash_1 = require("src/common/utils/crypto-hash");
let GoogleInitService = GoogleInitService_1 = class GoogleInitService {
    configService;
    redisService;
    logger = new common_1.Logger(GoogleInitService_1.name);
    constructor(configService, redisService) {
        this.configService = configService;
        this.redisService = redisService;
    }
    async execute() {
        try {
            const clientId = this.configService.get('GOOGLE_CLIENT_ID');
            if (!clientId) {
                this.logger.error('Google client ID is not configured');
                throw new common_1.BadRequestException('FAILED');
            }
            const redirectUri = this.configService.get('GOOGLE_REDIRECT_URI');
            if (!redirectUri) {
                this.logger.error('Google redirect URI is not configured');
                throw new common_1.BadRequestException('FAILED');
            }
            const scopes = google_1.GOOGLE_DEFAULT_SCOPES.join(' ');
            const stateTtlSeconds = (0, google_state_util_1.resolveGoogleStateTtlSeconds)(this.configService);
            const { rawToken, digest } = (0, crypto_hash_1.generateToken)();
            const searchParams = new URLSearchParams({
                client_id: clientId,
                redirect_uri: redirectUri,
                response_type: 'code',
                scope: scopes,
                access_type: 'offline',
                state: rawToken,
                prompt: google_1.GOOGLE_PROMPT,
            });
            await this.redisService.set((0, google_state_util_1.buildGoogleStateKey)(digest), '1', stateTtlSeconds);
            return {
                authorizationUrl: `${google_1.GOOGLE_OAUTH_URL}?${searchParams.toString()}`,
            };
        }
        catch (error) {
            this.logger.error('Google init failed', error);
            throw new common_1.BadRequestException('FAILED');
        }
    }
};
exports.GoogleInitService = GoogleInitService;
exports.GoogleInitService = GoogleInitService = GoogleInitService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        redis_service_1.RedisService])
], GoogleInitService);
//# sourceMappingURL=google-init.service.js.map