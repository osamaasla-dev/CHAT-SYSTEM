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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationsSettingsController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("src/auth/guards/jwt-auth.guard");
const jwt_session_guard_1 = require("src/auth/guards/jwt-session.guard");
const current_user_decorator_1 = require("src/auth/decorators/current-user.decorator");
const get_notifications_settings_service_1 = require("./services/get-notifications-settings.service");
const update_notifications_settings_service_1 = require("./services/update-notifications-settings.service");
const notifications_settings_dto_1 = require("./dto/notifications-settings.dto");
let NotificationsSettingsController = class NotificationsSettingsController {
    getNotificationsSettingsService;
    updateNotificationsSettingsService;
    constructor(getNotificationsSettingsService, updateNotificationsSettingsService) {
        this.getNotificationsSettingsService = getNotificationsSettingsService;
        this.updateNotificationsSettingsService = updateNotificationsSettingsService;
    }
    async getSettings(user) {
        return this.getNotificationsSettingsService.execute(user.id);
    }
    async updateSettings(user, body) {
        await this.updateNotificationsSettingsService.execute(user.id, body);
    }
};
exports.NotificationsSettingsController = NotificationsSettingsController;
__decorate([
    (0, common_1.Get)('notifications'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, jwt_session_guard_1.JwtSessionGuard),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], NotificationsSettingsController.prototype, "getSettings", null);
__decorate([
    (0, common_1.Patch)('notifications'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, jwt_session_guard_1.JwtSessionGuard),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, notifications_settings_dto_1.UpdateNotificationsSettingsDto]),
    __metadata("design:returntype", Promise)
], NotificationsSettingsController.prototype, "updateSettings", null);
exports.NotificationsSettingsController = NotificationsSettingsController = __decorate([
    (0, common_1.Controller)('settings'),
    __metadata("design:paramtypes", [get_notifications_settings_service_1.GetNotificationsSettingsService,
        update_notifications_settings_service_1.UpdateNotificationsSettingsService])
], NotificationsSettingsController);
//# sourceMappingURL=notifications-settings.controller.js.map