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
var MediaAssetDeleteService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.MediaAssetDeleteService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const cloudinary_1 = require("cloudinary");
const cloudinary_helpers_1 = require("../utils/cloudinary.helpers");
let MediaAssetDeleteService = MediaAssetDeleteService_1 = class MediaAssetDeleteService {
    configService;
    logger = new common_1.Logger(MediaAssetDeleteService_1.name);
    constructor(configService) {
        this.configService = configService;
        (0, cloudinary_helpers_1.initializeCloudinary)(this.configService);
    }
    async deleteByPublicId(publicId) {
        this.logger.log(`Deleting image ${publicId} started`);
        try {
            const response = (0, cloudinary_helpers_1.ensureDestroyResponse)(await cloudinary_1.v2.uploader.destroy(publicId, {
                resource_type: 'image',
                type: 'authenticated',
            }));
            const status = (0, cloudinary_helpers_1.getDestroyResultStatus)(response);
            this.logger.log(`Deleting image ${publicId} finished with status=${status}`);
            return {
                publicId,
                result: status,
            };
        }
        catch (error) {
            const reason = (0, cloudinary_helpers_1.toError)(error, 'Cloudinary delete failed');
            this.logger.error('Cloudinary delete failed', reason);
            throw reason;
        }
    }
};
exports.MediaAssetDeleteService = MediaAssetDeleteService;
exports.MediaAssetDeleteService = MediaAssetDeleteService = MediaAssetDeleteService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], MediaAssetDeleteService);
//# sourceMappingURL=media-asset-delete.service.js.map