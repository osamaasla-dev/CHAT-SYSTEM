"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MediaModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const moderation_module_1 = require("src/moderation/moderation.module");
const media_controller_1 = require("./media.controller");
const media_upload_service_1 = require("./services/media-upload.service");
const media_delete_service_1 = require("./services/media-delete.service");
const media_url_service_1 = require("./services/media-url.service");
const moderated_media_upload_service_1 = require("./services/moderated-media-upload.service");
const sessions_module_1 = require("src/sessions/sessions.module");
const media_repository_1 = require("./repositories/media.repository");
const avatar_media_service_1 = require("./services/avatar-media.service");
const media_asset_delete_service_1 = require("./services/media-asset-delete.service");
const prisma_module_1 = require("src/prisma/prisma.module");
let MediaModule = class MediaModule {
};
exports.MediaModule = MediaModule;
exports.MediaModule = MediaModule = __decorate([
    (0, common_1.Module)({
        imports: [prisma_module_1.PrismaModule, config_1.ConfigModule, moderation_module_1.ModerationModule, sessions_module_1.SessionsModule],
        providers: [
            media_upload_service_1.MediaUploadService,
            media_delete_service_1.MediaDeleteService,
            media_url_service_1.MediaUrlService,
            moderated_media_upload_service_1.ModeratedMediaUploadService,
            media_repository_1.MediaRepository,
            avatar_media_service_1.AvatarMediaService,
            media_asset_delete_service_1.MediaAssetDeleteService,
        ],
        controllers: [media_controller_1.MediaController],
        exports: [
            media_upload_service_1.MediaUploadService,
            media_delete_service_1.MediaDeleteService,
            media_url_service_1.MediaUrlService,
            moderated_media_upload_service_1.ModeratedMediaUploadService,
            media_repository_1.MediaRepository,
            avatar_media_service_1.AvatarMediaService,
        ],
    })
], MediaModule);
//# sourceMappingURL=media.module.js.map