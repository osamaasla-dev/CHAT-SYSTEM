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
var ModeratedMediaUploadService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ModeratedMediaUploadService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const media_upload_service_1 = require("./media-upload.service");
const media_repository_1 = require("../repositories/media.repository");
const media_asset_delete_service_1 = require("./media-asset-delete.service");
let ModeratedMediaUploadService = ModeratedMediaUploadService_1 = class ModeratedMediaUploadService {
    mediaUploadService;
    mediaRepository;
    mediaAssetDeleteService;
    logger = new common_1.Logger(ModeratedMediaUploadService_1.name);
    constructor(mediaUploadService, mediaRepository, mediaAssetDeleteService) {
        this.mediaUploadService = mediaUploadService;
        this.mediaRepository = mediaRepository;
        this.mediaAssetDeleteService = mediaAssetDeleteService;
    }
    async execute(params) {
        this.logger.log(`Uploading moderated image for author ${params.authorId} started`);
        const upload = await this.mediaUploadService.execute({
            stream: params.stream,
            folder: params.folder,
        });
        try {
            const media = await this.mediaRepository.create({
                ownerId: params.authorId,
                type: client_1.MediaType.IMAGE,
                context: client_1.MediaContext.TEMP,
                publicId: upload.publicId,
            });
            this.logger.log(`Uploading moderated image for author ${params.authorId} success`);
            return { mediaId: media.id, publicId: media.publicId };
        }
        catch (error) {
            if (upload.publicId) {
                await this.mediaAssetDeleteService
                    .deleteByPublicId(upload.publicId)
                    .catch(() => undefined);
            }
            this.logger.warn(`Media moderation failed`, error);
            throw new common_1.BadRequestException('FAILED');
        }
    }
};
exports.ModeratedMediaUploadService = ModeratedMediaUploadService;
exports.ModeratedMediaUploadService = ModeratedMediaUploadService = ModeratedMediaUploadService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [media_upload_service_1.MediaUploadService,
        media_repository_1.MediaRepository,
        media_asset_delete_service_1.MediaAssetDeleteService])
], ModeratedMediaUploadService);
//# sourceMappingURL=moderated-media-upload.service.js.map