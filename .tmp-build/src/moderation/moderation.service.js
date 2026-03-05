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
exports.ModerationService = void 0;
const common_1 = require("@nestjs/common");
const text_moderation_service_1 = require("./services/text-moderation.service");
const image_moderation_service_1 = require("./services/image-moderation.service");
let ModerationService = class ModerationService {
    textModerationService;
    imageModerationService;
    constructor(textModerationService, imageModerationService) {
        this.textModerationService = textModerationService;
        this.imageModerationService = imageModerationService;
    }
    moderateText(text) {
        return this.textModerationService.moderate(text);
    }
    moderateImage(params) {
        return this.imageModerationService.moderate(params);
    }
};
exports.ModerationService = ModerationService;
exports.ModerationService = ModerationService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [text_moderation_service_1.TextModerationService,
        image_moderation_service_1.ImageModerationService])
], ModerationService);
//# sourceMappingURL=moderation.service.js.map