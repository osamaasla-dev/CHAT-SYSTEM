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
var MediaUploadService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.MediaUploadService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const cloudinary_1 = require("cloudinary");
const cloudinary_helpers_1 = require("../utils/cloudinary.helpers");
let MediaUploadService = MediaUploadService_1 = class MediaUploadService {
    configService;
    logger = new common_1.Logger(MediaUploadService_1.name);
    constructor(configService) {
        this.configService = configService;
        (0, cloudinary_helpers_1.initializeCloudinary)(this.configService);
    }
    async execute(params) {
        this.logger.log('Uploading image to Cloudinary started');
        if (!params.stream) {
            this.logger.warn('File is required');
            throw new common_1.BadRequestException('File is required');
        }
        const options = {
            folder: params.folder,
            resource_type: 'image',
            type: 'authenticated',
        };
        return new Promise((resolve, reject) => {
            const uploadStream = cloudinary_1.v2.uploader.upload_stream(options, (error, result) => {
                if (error || !result) {
                    const reason = (0, cloudinary_helpers_1.toError)(error, 'Cloudinary upload failed');
                    this.logger.error('Cloudinary upload failed', reason);
                    return reject(reason);
                }
                resolve({
                    publicId: result.public_id,
                    url: result.secure_url ?? result.url ?? '',
                });
            });
            params.stream?.on('error', (error) => {
                const reason = (0, cloudinary_helpers_1.toError)(error, 'Failed to stream file to Cloudinary');
                uploadStream.destroy(reason);
                reject(reason);
            });
            params.stream?.pipe(uploadStream);
        });
    }
};
exports.MediaUploadService = MediaUploadService;
exports.MediaUploadService = MediaUploadService = MediaUploadService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], MediaUploadService);
//# sourceMappingURL=media-upload.service.js.map