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
var PrivacyService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PrivacyService = void 0;
const common_1 = require("@nestjs/common");
const privacy_settings_repository_1 = require("./repositories/privacy-settings.repository");
let PrivacyService = PrivacyService_1 = class PrivacyService {
    privacySettingsRepository;
    logger = new common_1.Logger(PrivacyService_1.name);
    constructor(privacySettingsRepository) {
        this.privacySettingsRepository = privacySettingsRepository;
    }
    create(data, tx) {
        return this.privacySettingsRepository.create(data, tx);
    }
    async ensureSettingsForUser(userId, tx) {
        const existing = await this.privacySettingsRepository.findByUserId(userId, tx);
        if (existing) {
            return existing;
        }
        this.logger.log(`Creating privacy settings for user ${userId}`);
        return this.create({
            userId,
        }, tx);
    }
    async isPresenceHidden(userId, tx) {
        const settings = await this.ensureSettingsForUser(userId, tx);
        return !settings.presenceVisibility;
    }
};
exports.PrivacyService = PrivacyService;
exports.PrivacyService = PrivacyService = PrivacyService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [privacy_settings_repository_1.PrivacySettingsRepository])
], PrivacyService);
//# sourceMappingURL=privacy.service.js.map