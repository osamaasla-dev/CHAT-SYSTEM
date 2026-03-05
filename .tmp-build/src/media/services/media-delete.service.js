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
var MediaDeleteService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.MediaDeleteService = void 0;
const common_1 = require("@nestjs/common");
const media_repository_1 = require("../repositories/media.repository");
const media_asset_delete_service_1 = require("./media-asset-delete.service");
let MediaDeleteService = MediaDeleteService_1 = class MediaDeleteService {
    mediaRepository;
    mediaAssetDeleteService;
    logger = new common_1.Logger(MediaDeleteService_1.name);
    constructor(mediaRepository, mediaAssetDeleteService) {
        this.mediaRepository = mediaRepository;
        this.mediaAssetDeleteService = mediaAssetDeleteService;
    }
    async execute(params) {
        const { mediaId, tx } = params;
        this.logger.log(`Deleting media ${mediaId} started`);
        const media = await this.mediaRepository.findById(mediaId, tx);
        if (!media) {
            this.logger.warn(`Media not found: mediaId=${mediaId}`);
            throw new common_1.NotFoundException('MEDIA_NOT_FOUND');
        }
        const publicId = media.publicId;
        await this.mediaRepository.update({ id: media.id }, { deletedAt: new Date() }, tx);
        if (!publicId) {
            return { publicId: '', result: 'not_found' };
        }
        this.logger.log(`Deleting image ${publicId} from Cloudinary started`);
        return this.mediaAssetDeleteService.deleteByPublicId(publicId);
    }
};
exports.MediaDeleteService = MediaDeleteService;
exports.MediaDeleteService = MediaDeleteService = MediaDeleteService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [media_repository_1.MediaRepository,
        media_asset_delete_service_1.MediaAssetDeleteService])
], MediaDeleteService);
//# sourceMappingURL=media-delete.service.js.map