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
exports.GetNotificationsSettingsService = void 0;
const common_1 = require("@nestjs/common");
const notifications_settings_repository_1 = require("../repositories/notifications-settings.repository");
let GetNotificationsSettingsService = class GetNotificationsSettingsService {
    notificationsSettingsRepository;
    constructor(notificationsSettingsRepository) {
        this.notificationsSettingsRepository = notificationsSettingsRepository;
    }
    async execute(userId) {
        const settings = await this.notificationsSettingsRepository.findByUserId(userId);
        if (!settings) {
            throw new common_1.NotFoundException('NOTIFICATION_SETTINGS_NOT_FOUND');
        }
        return settings;
    }
};
exports.GetNotificationsSettingsService = GetNotificationsSettingsService;
exports.GetNotificationsSettingsService = GetNotificationsSettingsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [notifications_settings_repository_1.NotificationsSettingsRepository])
], GetNotificationsSettingsService);
//# sourceMappingURL=get-notifications-settings.service.js.map