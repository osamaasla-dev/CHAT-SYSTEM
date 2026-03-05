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
var GetPrivacySettingService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.GetPrivacySettingService = void 0;
const common_1 = require("@nestjs/common");
const privacy_settings_repository_1 = require("../repositories/privacy-settings.repository");
let GetPrivacySettingService = GetPrivacySettingService_1 = class GetPrivacySettingService {
    privacySettingsRepository;
    logger = new common_1.Logger(GetPrivacySettingService_1.name);
    constructor(privacySettingsRepository) {
        this.privacySettingsRepository = privacySettingsRepository;
    }
    async execute(userId) {
        this.logger.log(`Fetching privacy settings for user ${userId} started`);
        const settings = await this.privacySettingsRepository.findByUserId(userId);
        if (!settings) {
            this.logger.warn(`Privacy settings not found for user ${userId}`);
            throw new common_1.NotFoundException('PRIVACY_SETTINGS_NOT_FOUND');
        }
        return settings;
    }
};
exports.GetPrivacySettingService = GetPrivacySettingService;
exports.GetPrivacySettingService = GetPrivacySettingService = GetPrivacySettingService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [privacy_settings_repository_1.PrivacySettingsRepository])
], GetPrivacySettingService);
//# sourceMappingURL=get-privacy-setting.service.js.map