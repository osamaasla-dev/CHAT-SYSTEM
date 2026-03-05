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
var ImageModerationService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ImageModerationService = void 0;
const common_1 = require("@nestjs/common");
const moderation_client_service_1 = require("./moderation-client.service");
let ImageModerationService = ImageModerationService_1 = class ImageModerationService {
    moderationClient;
    logger = new common_1.Logger(ImageModerationService_1.name);
    constructor(moderationClient) {
        this.moderationClient = moderationClient;
    }
    async moderate(params) {
        try {
            this.logger.log(`Moderating image ${params.url} started`);
            const client = this.moderationClient.getClient();
            const result = await client.content.submit({
                content: {
                    type: 'image',
                    url: params.url,
                },
                contentId: params.contentId,
                authorId: params.authorId,
                metadata: params.metadata,
            });
            return {
                flagged: result.evaluation.flagged,
                action: result.recommendation.action,
                evaluation: result.evaluation,
                recommendation: result.recommendation,
                raw: result,
            };
        }
        catch (error) {
            this.logger.error('Failed to moderate image content', error);
            throw error;
        }
    }
};
exports.ImageModerationService = ImageModerationService;
exports.ImageModerationService = ImageModerationService = ImageModerationService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [moderation_client_service_1.ModerationClientService])
], ImageModerationService);
//# sourceMappingURL=image-moderation.service.js.map