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
var AvatarMediaService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AvatarMediaService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const media_repository_1 = require("../repositories/media.repository");
const media_delete_service_1 = require("./media-delete.service");
let AvatarMediaService = AvatarMediaService_1 = class AvatarMediaService {
    mediaRepository;
    mediaDeleteService;
    logger = new common_1.Logger(AvatarMediaService_1.name);
    constructor(mediaRepository, mediaDeleteService) {
        this.mediaRepository = mediaRepository;
        this.mediaDeleteService = mediaDeleteService;
    }
    async useMediaForAvatar(params) {
        const { userId, newMediaId, previousAvatarMediaId, tx } = params;
        const newMedia = await this.mediaRepository.findById(newMediaId, tx);
        if (!newMedia) {
            this.logger.warn(`Avatar media not found: mediaId=${newMediaId} userId=${userId}`);
            throw new common_1.BadRequestException('AVATAR_MEDIA_NOT_FOUND');
        }
        if (newMedia.ownerId !== userId) {
            this.logger.warn(`Avatar media does not belong to user: mediaId=${newMediaId} ownerId=${newMedia.ownerId} userId=${userId}`);
            throw new common_1.BadRequestException('AVATAR_MEDIA_FORBIDDEN');
        }
        if (newMedia.context !== client_1.MediaContext.TEMP) {
            this.logger.warn(`Avatar media has invalid context: mediaId=${newMediaId} context=${newMedia.context}`);
            throw new common_1.BadRequestException('AVATAR_MEDIA_INVALID_CONTEXT');
        }
        await this.mediaRepository.update({ id: newMedia.id }, {
            context: client_1.MediaContext.AVATAR,
            deletedAt: null,
        }, tx);
        if (previousAvatarMediaId && previousAvatarMediaId !== newMedia.id) {
            await this.mediaDeleteService
                .execute({ mediaId: previousAvatarMediaId, tx })
                .catch(() => undefined);
            this.logger.log(`Previous avatar media deleted: mediaId=${previousAvatarMediaId} userId=${userId}`);
        }
        return {
            mediaId: newMedia.id,
            publicId: newMedia.publicId,
        };
    }
};
exports.AvatarMediaService = AvatarMediaService;
exports.AvatarMediaService = AvatarMediaService = AvatarMediaService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [media_repository_1.MediaRepository,
        media_delete_service_1.MediaDeleteService])
], AvatarMediaService);
//# sourceMappingURL=avatar-media.service.js.map