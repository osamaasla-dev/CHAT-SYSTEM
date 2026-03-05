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
exports.PrivacyController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("src/auth/guards/jwt-auth.guard");
const jwt_session_guard_1 = require("src/auth/guards/jwt-session.guard");
const current_user_decorator_1 = require("src/auth/decorators/current-user.decorator");
const update_privacy_settings_dto_1 = require("./dto/update-privacy-settings.dto");
const update_privacy_settings_service_1 = require("./services/update-privacy-settings.service");
const get_privacy_setting_service_1 = require("./services/get-privacy-setting.service");
let PrivacyController = class PrivacyController {
    updatePrivacySettingsService;
    getPrivacySettingService;
    constructor(updatePrivacySettingsService, getPrivacySettingService) {
        this.updatePrivacySettingsService = updatePrivacySettingsService;
        this.getPrivacySettingService = getPrivacySettingService;
    }
    async getPrivacySettings(user) {
        return this.getPrivacySettingService.execute(user.id);
    }
    async updatePrivacySettings(user, body) {
        await this.updatePrivacySettingsService.execute(user.id, body);
    }
};
exports.PrivacyController = PrivacyController;
__decorate([
    (0, common_1.Get)('privacy'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, jwt_session_guard_1.JwtSessionGuard),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PrivacyController.prototype, "getPrivacySettings", null);
__decorate([
    (0, common_1.Patch)('privacy'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, jwt_session_guard_1.JwtSessionGuard),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, update_privacy_settings_dto_1.UpdatePrivacySettingsDto]),
    __metadata("design:returntype", Promise)
], PrivacyController.prototype, "updatePrivacySettings", null);
exports.PrivacyController = PrivacyController = __decorate([
    (0, common_1.Controller)('settings'),
    __metadata("design:paramtypes", [update_privacy_settings_service_1.UpdatePrivacySettingsService,
        get_privacy_setting_service_1.GetPrivacySettingService])
], PrivacyController);
//# sourceMappingURL=privacy.controller.js.map