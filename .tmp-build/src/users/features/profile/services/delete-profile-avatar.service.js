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
var DeleteProfileAvatarService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.DeleteProfileAvatarService = void 0;
const common_1 = require("@nestjs/common");
const users_service_1 = require("src/users/users.service");
const users_repository_1 = require("src/users/repositories/users.repository");
const media_delete_service_1 = require("src/media/services/media-delete.service");
const rate_limit_service_1 = require("src/common/services/rate-limit.service");
const rate_limit_constants_1 = require("../constants/rate-limit.constants");
const prisma_service_1 = require("src/prisma/prisma.service");
let DeleteProfileAvatarService = DeleteProfileAvatarService_1 = class DeleteProfileAvatarService {
    usersService;
    usersRepository;
    mediaDeleteService;
    rateLimitService;
    prisma;
    logger = new common_1.Logger(DeleteProfileAvatarService_1.name);
    constructor(usersService, usersRepository, mediaDeleteService, rateLimitService, prisma) {
        this.usersService = usersService;
        this.usersRepository = usersRepository;
        this.mediaDeleteService = mediaDeleteService;
        this.rateLimitService = rateLimitService;
        this.prisma = prisma;
    }
    async execute(userId) {
        this.logger.log(`Deleting avatar for user ${userId} started`);
        const { keyPrefix, limit, windowSeconds } = rate_limit_constants_1.PROFILE_RATE_LIMITS.deleteAvatar;
        await this.rateLimitService.enforceRateLimit({
            keyPrefix,
            identifier: userId,
            limit,
            windowSeconds,
            logContext: `profile:avatar:delete userId=${userId}`,
        });
        const user = await this.usersService.ensureUserExists(userId);
        if (!user.avatarMediaId) {
            this.logger.warn(`User ${userId} has no avatar to delete`);
            throw new common_1.BadRequestException('AVATAR_NOT_SET');
        }
        try {
            await this.prisma.$transaction(async (tx) => {
                await this.mediaDeleteService.execute({
                    mediaId: user.avatarMediaId,
                    tx,
                });
                await this.usersRepository.update({ id: userId }, {
                    avatarMediaId: null,
                }, tx);
            });
            this.logger.log(`Avatar deleted for user ${userId}`);
        }
        catch (error) {
            this.logger.error(`Failed deleting avatar for user ${userId}`, error);
            throw new common_1.BadRequestException('FAILED');
        }
    }
};
exports.DeleteProfileAvatarService = DeleteProfileAvatarService;
exports.DeleteProfileAvatarService = DeleteProfileAvatarService = DeleteProfileAvatarService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [users_service_1.UsersService,
        users_repository_1.UsersRepository,
        media_delete_service_1.MediaDeleteService,
        rate_limit_service_1.RateLimitService,
        prisma_service_1.PrismaService])
], DeleteProfileAvatarService);
//# sourceMappingURL=delete-profile-avatar.service.js.map