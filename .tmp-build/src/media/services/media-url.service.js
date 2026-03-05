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
Object.defineProperty(exports, "__esModule", { value: true });
exports.MediaUrlService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const cloudinary_1 = require("cloudinary");
const cloudinary_helpers_1 = require("../utils/cloudinary.helpers");
let MediaUrlService = class MediaUrlService {
    configService;
    ttlSeconds = 60 * 60;
    constructor(configService) {
        this.configService = configService;
        (0, cloudinary_helpers_1.initializeCloudinary)(this.configService);
    }
    generateUrl(params) {
        const now = Math.floor(Date.now() / 1000);
        const expiresAtUnix = now + this.ttlSeconds;
        const url = cloudinary_1.v2.url(params.publicId, {
            type: 'authenticated',
            resource_type: 'image',
            sign_url: true,
            expires_at: expiresAtUnix,
        });
        return {
            url,
            expiresAt: new Date(expiresAtUnix * 1000),
        };
    }
};
exports.MediaUrlService = MediaUrlService;
exports.MediaUrlService = MediaUrlService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], MediaUrlService);
//# sourceMappingURL=media-url.service.js.map