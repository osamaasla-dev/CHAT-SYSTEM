"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ModerationModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const moderation_service_1 = require("./moderation.service");
const moderation_controller_1 = require("./moderation.controller");
const moderation_client_service_1 = require("./services/moderation-client.service");
const text_moderation_service_1 = require("./services/text-moderation.service");
const image_moderation_service_1 = require("./services/image-moderation.service");
let ModerationModule = class ModerationModule {
};
exports.ModerationModule = ModerationModule;
exports.ModerationModule = ModerationModule = __decorate([
    (0, common_1.Module)({
        imports: [config_1.ConfigModule],
        providers: [
            moderation_client_service_1.ModerationClientService,
            text_moderation_service_1.TextModerationService,
            image_moderation_service_1.ImageModerationService,
            moderation_service_1.ModerationService,
        ],
        controllers: [moderation_controller_1.ModerationController],
        exports: [moderation_service_1.ModerationService, text_moderation_service_1.TextModerationService, image_moderation_service_1.ImageModerationService],
    })
], ModerationModule);
//# sourceMappingURL=moderation.module.js.map