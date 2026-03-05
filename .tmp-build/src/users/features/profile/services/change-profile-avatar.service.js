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
var ChangeProfileAvatarService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChangeProfileAvatarService = void 0;
const common_1 = require("@nestjs/common");
const users_service_1 = require("src/users/users.service");
const users_repository_1 = require("src/users/repositories/users.repository");
const avatar_media_service_1 = require("src/media/services/avatar-media.service");
const rate_limit_service_1 = require("src/common/services/rate-limit.service");
const rate_limit_constants_1 = require("../constants/rate-limit.constants");
const prisma_service_1 = require("src/prisma/prisma.service");
let ChangeProfileAvatarService = ChangeProfileAvatarService_1 = class ChangeProfileAvatarService {
    usersService;
    usersRepository;
    avatarMediaService;
    rateLimitService;
    prisma;
    logger = new common_1.Logger(ChangeProfileAvatarService_1.name);
    constructor(usersService, usersRepository, avatarMediaService, rateLimitService, prisma) {
        this.usersService = usersService;
        this.usersRepository = usersRepository;
        this.avatarMediaService = avatarMediaService;
        this.rateLimitService = rateLimitService;
        this.prisma = prisma;
    }
    async execute(params) {
        this.logger.log(`Changing avatar for user ${params.userId} using media ${params.avatarMediaId} started`);
        const { keyPrefix, limit, windowSeconds } = rate_limit_constants_1.PROFILE_RATE_LIMITS.changeAvatar;
        await this.rateLimitService.enforceRateLimit({
            keyPrefix,
            identifier: params.userId,
            limit,
            windowSeconds,
            logContext: `profile:avatar:change userId=${params.userId}`,
        });
        try {
            const result = await this.prisma.$transaction(async (tx) => {
                const user = await this.usersService.ensureUserExists(params.userId, tx);
                const mediaResult = await this.avatarMediaService.useMediaForAvatar({
                    userId: user.id,
                    newMediaId: params.avatarMediaId,
                    previousAvatarMediaId: user.avatarMediaId ?? undefined,
                    tx,
                });
                await this.usersRepository.update({ id: user.id }, {
                    avatarMediaId: mediaResult.mediaId,
                }, tx);
                return mediaResult;
            });
            return result;
        }
        catch (error) {
            this.logger.warn(`Change avatar failed`, error);
            throw new common_1.BadRequestException('FAILED');
        }
    }
};
exports.ChangeProfileAvatarService = ChangeProfileAvatarService;
exports.ChangeProfileAvatarService = ChangeProfileAvatarService = ChangeProfileAvatarService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [users_service_1.UsersService,
        users_repository_1.UsersRepository,
        avatar_media_service_1.AvatarMediaService,
        rate_limit_service_1.RateLimitService,
        prisma_service_1.PrismaService])
], ChangeProfileAvatarService);
//# sourceMappingURL=change-profile-avatar.service.js.map