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
var UpdatePrivacySettingsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdatePrivacySettingsService = void 0;
const common_1 = require("@nestjs/common");
const privacy_settings_repository_1 = require("../repositories/privacy-settings.repository");
const rate_limit_service_1 = require("src/common/services/rate-limit.service");
const rate_limit_constants_1 = require("../constants/rate-limit.constants");
const privacy_service_1 = require("../privacy.service");
let UpdatePrivacySettingsService = UpdatePrivacySettingsService_1 = class UpdatePrivacySettingsService {
    privacySettingsRepository;
    rateLimitService;
    privacyService;
    logger = new common_1.Logger(UpdatePrivacySettingsService_1.name);
    constructor(privacySettingsRepository, rateLimitService, privacyService) {
        this.privacySettingsRepository = privacySettingsRepository;
        this.rateLimitService = rateLimitService;
        this.privacyService = privacyService;
    }
    async execute(userId, input) {
        this.logger.log(`Updating privacy settings for user ${userId} started`);
        const { keyPrefix, limit, windowSeconds } = rate_limit_constants_1.UPDATE_PRIVACY_SETTINGS_RATE_LIMITS.updatePrivacySettings;
        await this.rateLimitService.enforceRateLimit({
            keyPrefix,
            identifier: userId,
            limit,
            windowSeconds,
            logContext: `privacy:update userId=${userId}`,
        });
        const userPrivacy = await this.privacyService.ensureSettingsForUser(userId);
        const definedEntries = Object.entries(input).filter(([, value]) => value !== undefined);
        if (definedEntries.length === 0) {
            throw new common_1.BadRequestException('NO_CHANGES_PROVIDED');
        }
        if (definedEntries.length > 1) {
            throw new common_1.BadRequestException('ONLY_ONE_FIELD_ALLOWED');
        }
        const [field, value] = definedEntries[0];
        const updateData = {};
        switch (field) {
            case 'presenceVisibility':
                updateData.presenceVisibility = value;
                break;
            case 'readReceiptsVisibility': {
                const nextValue = value;
                updateData.readReceiptsVisibility = nextValue;
                if (nextValue !== userPrivacy.readReceiptsVisibility) {
                    updateData.readReceiptsVisibilityUpdatedAt = new Date();
                }
                break;
            }
            case 'avatarVisibility':
                updateData.avatarVisibility = value;
                break;
            case 'usernameSearch':
                updateData.usernameSearch = value;
                break;
            case 'allowDirectMessages':
                updateData.allowDirectMessages = value;
                break;
            default:
                throw new common_1.BadRequestException('INVALID_PRIVACY_FIELD');
        }
        try {
            this.logger.log(`Updating privacy settings for user ${userId}`);
            await this.privacySettingsRepository.update({ userId: userPrivacy.userId }, updateData);
            this.logger.log(`Privacy settings updated for user ${userId} successfully`);
        }
        catch (error) {
            this.logger.error(`Failed to update privacy settings for ${userId}`, error);
            throw new common_1.BadRequestException('FAILED');
        }
    }
};
exports.UpdatePrivacySettingsService = UpdatePrivacySettingsService;
exports.UpdatePrivacySettingsService = UpdatePrivacySettingsService = UpdatePrivacySettingsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [privacy_settings_repository_1.PrivacySettingsRepository,
        rate_limit_service_1.RateLimitService,
        privacy_service_1.PrivacyService])
], UpdatePrivacySettingsService);
//# sourceMappingURL=update-privacy-settings.service.js.map