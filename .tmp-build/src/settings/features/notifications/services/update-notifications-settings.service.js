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
var UpdateNotificationsSettingsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateNotificationsSettingsService = void 0;
const common_1 = require("@nestjs/common");
const rate_limit_service_1 = require("src/common/services/rate-limit.service");
const notifications_settings_repository_1 = require("../repositories/notifications-settings.repository");
const rate_limit_constants_1 = require("../constants/rate-limit.constants");
const notifications_settings_service_1 = require("../notifications-settings.service");
let UpdateNotificationsSettingsService = UpdateNotificationsSettingsService_1 = class UpdateNotificationsSettingsService {
    notificationsSettingsRepository;
    rateLimitService;
    notificationsSettingsService;
    logger = new common_1.Logger(UpdateNotificationsSettingsService_1.name);
    constructor(notificationsSettingsRepository, rateLimitService, notificationsSettingsService) {
        this.notificationsSettingsRepository = notificationsSettingsRepository;
        this.rateLimitService = rateLimitService;
        this.notificationsSettingsService = notificationsSettingsService;
    }
    async execute(userId, input) {
        this.logger.log(`Updating notification settings for user ${userId} started`);
        const { keyPrefix, limit, windowSeconds } = rate_limit_constants_1.UPDATE_NOTIFICATIONS_SETTINGS_RATE_LIMITS.updateNotificationsSettings;
        await this.rateLimitService.enforceRateLimit({
            keyPrefix,
            identifier: userId,
            limit,
            windowSeconds,
            logContext: `notifications:update userId=${userId}`,
        });
        const userNotificationsSettings = await this.notificationsSettingsService.ensureSettingsForUser(userId);
        const definedEntries = Object.entries(input).filter(([, value]) => value !== undefined);
        if (definedEntries.length === 0) {
            throw new common_1.BadRequestException('NO_CHANGES_PROVIDED');
        }
        if (definedEntries.length > 1) {
            throw new common_1.BadRequestException('ONLY_ONE_FIELD_ALLOWED');
        }
        const [field, value] = definedEntries[0];
        const updateData = { [field]: value };
        try {
            await this.notificationsSettingsRepository.update({ userId: userNotificationsSettings.userId }, updateData);
            this.logger.log(`Notification settings updated for user ${userId} successfully`);
        }
        catch (error) {
            this.logger.error(`Failed to update notification settings for ${userId}`, error);
            throw new common_1.BadRequestException('FAILED');
        }
    }
};
exports.UpdateNotificationsSettingsService = UpdateNotificationsSettingsService;
exports.UpdateNotificationsSettingsService = UpdateNotificationsSettingsService = UpdateNotificationsSettingsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [notifications_settings_repository_1.NotificationsSettingsRepository,
        rate_limit_service_1.RateLimitService,
        notifications_settings_service_1.NotificationsSettingsService])
], UpdateNotificationsSettingsService);
//# sourceMappingURL=update-notifications-settings.service.js.map