"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationsSettingsModule = void 0;
const common_1 = require("@nestjs/common");
const notifications_settings_controller_1 = require("./notifications-settings.controller");
const prisma_module_1 = require("src/prisma/prisma.module");
const common_module_1 = require("src/common/common.module");
const update_notifications_settings_service_1 = require("./services/update-notifications-settings.service");
const notifications_settings_repository_1 = require("./repositories/notifications-settings.repository");
const get_notifications_settings_service_1 = require("./services/get-notifications-settings.service");
const sessions_module_1 = require("src/sessions/sessions.module");
const notifications_settings_service_1 = require("./notifications-settings.service");
let NotificationsSettingsModule = class NotificationsSettingsModule {
};
exports.NotificationsSettingsModule = NotificationsSettingsModule;
exports.NotificationsSettingsModule = NotificationsSettingsModule = __decorate([
    (0, common_1.Module)({
        imports: [prisma_module_1.PrismaModule, common_module_1.CommonModule, sessions_module_1.SessionsModule],
        controllers: [notifications_settings_controller_1.NotificationsSettingsController],
        providers: [
            notifications_settings_repository_1.NotificationsSettingsRepository,
            get_notifications_settings_service_1.GetNotificationsSettingsService,
            update_notifications_settings_service_1.UpdateNotificationsSettingsService,
            notifications_settings_service_1.NotificationsSettingsService,
        ],
        exports: [notifications_settings_service_1.NotificationsSettingsService],
    })
], NotificationsSettingsModule);
//# sourceMappingURL=notifications-settings.module.js.map