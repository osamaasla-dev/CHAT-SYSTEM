"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PrivacyModule = void 0;
const common_1 = require("@nestjs/common");
const privacy_controller_1 = require("./privacy.controller");
const prisma_module_1 = require("src/prisma/prisma.module");
const users_module_1 = require("src/users/users.module");
const common_module_1 = require("src/common/common.module");
const update_privacy_settings_service_1 = require("./services/update-privacy-settings.service");
const sessions_module_1 = require("src/sessions/sessions.module");
const privacy_settings_repository_1 = require("./repositories/privacy-settings.repository");
const get_privacy_setting_service_1 = require("./services/get-privacy-setting.service");
const privacy_service_1 = require("./privacy.service");
let PrivacyModule = class PrivacyModule {
};
exports.PrivacyModule = PrivacyModule;
exports.PrivacyModule = PrivacyModule = __decorate([
    (0, common_1.Module)({
        imports: [prisma_module_1.PrismaModule, users_module_1.UsersModule, common_module_1.CommonModule, sessions_module_1.SessionsModule],
        controllers: [privacy_controller_1.PrivacyController],
        providers: [
            privacy_settings_repository_1.PrivacySettingsRepository,
            update_privacy_settings_service_1.UpdatePrivacySettingsService,
            get_privacy_setting_service_1.GetPrivacySettingService,
            privacy_service_1.PrivacyService,
        ],
        exports: [privacy_service_1.PrivacyService],
    })
], PrivacyModule);
//# sourceMappingURL=privacy.module.js.map