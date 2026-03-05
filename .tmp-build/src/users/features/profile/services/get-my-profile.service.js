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
var GetMyProfileService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.GetMyProfileService = void 0;
const common_1 = require("@nestjs/common");
const rate_limit_service_1 = require("src/common/services/rate-limit.service");
const rate_limit_constants_1 = require("../constants/rate-limit.constants");
const media_url_service_1 = require("src/media/services/media-url.service");
const users_repository_1 = require("src/users/repositories/users.repository");
let GetMyProfileService = GetMyProfileService_1 = class GetMyProfileService {
    rateLimitService;
    mediaUrlService;
    usersRepository;
    logger = new common_1.Logger(GetMyProfileService_1.name);
    constructor(rateLimitService, mediaUrlService, usersRepository) {
        this.rateLimitService = rateLimitService;
        this.mediaUrlService = mediaUrlService;
        this.usersRepository = usersRepository;
    }
    async getByUserId(userId) {
        const { keyPrefix, limit, windowSeconds } = rate_limit_constants_1.PROFILE_RATE_LIMITS.getMyProfile;
        await this.rateLimitService.enforceRateLimit({
            keyPrefix,
            identifier: userId,
            limit,
            windowSeconds,
            logContext: `profile:get userId=${userId}`,
        });
        try {
            this.logger.log(`Getting profile for user ${userId} started`);
            const user = await this.usersRepository.findByIdWithAvatarMedia(userId);
            if (!user) {
                throw new common_1.BadRequestException('USER_NOT_FOUND');
            }
            this.logger.log(`Getting profile for user ${userId} successfully`);
            const avatarUrl = user.avatarMedia
                ? this.mediaUrlService.generateUrl({
                    publicId: user.avatarMedia.publicId,
                }).url
                : null;
            return {
                avatarUrl,
                username: user.username,
                name: user.name,
                email: user.email,
                hasPassword: Boolean(user.password),
                status: user.status,
                deletedAt: user.deletedAt,
            };
        }
        catch (error) {
            this.logger.error(`Getting profile for user ${userId} failed`, error);
            throw new common_1.BadRequestException('FAILED');
        }
    }
};
exports.GetMyProfileService = GetMyProfileService;
exports.GetMyProfileService = GetMyProfileService = GetMyProfileService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [rate_limit_service_1.RateLimitService,
        media_url_service_1.MediaUrlService,
        users_repository_1.UsersRepository])
], GetMyProfileService);
//# sourceMappingURL=get-my-profile.service.js.map