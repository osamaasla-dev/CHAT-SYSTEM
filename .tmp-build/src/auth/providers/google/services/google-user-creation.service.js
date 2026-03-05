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
var GoogleUserCreationService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.GoogleUserCreationService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const user_auth_account_service_1 = require("src/users/features/credentials/user-auth-account.service");
const privacy_service_1 = require("src/settings/features/privacy/privacy.service");
const notifications_settings_service_1 = require("src/settings/features/notifications/notifications-settings.service");
let GoogleUserCreationService = GoogleUserCreationService_1 = class GoogleUserCreationService {
    userAuthAccountService;
    privacyService;
    notificationsSettingsService;
    logger = new common_1.Logger(GoogleUserCreationService_1.name);
    constructor(userAuthAccountService, privacyService, notificationsSettingsService) {
        this.userAuthAccountService = userAuthAccountService;
        this.privacyService = privacyService;
        this.notificationsSettingsService = notificationsSettingsService;
    }
    async createUserFromGoogleProfile(profile, tx) {
        this.logger.log('creating user from Google profile');
        const name = profile.name ||
            [profile.given_name, profile.family_name].filter(Boolean).join(' ') ||
            'Google User';
        const username = await this.userAuthAccountService.generateUniqueUsername(name);
        const newUser = await this.userAuthAccountService.createUser({
            name,
            username,
            email: profile.email,
            password: null,
            status: client_1.UserStatus.ACTIVE,
            emailVerifiedAt: new Date(),
            emailVerificationToken: null,
            emailVerificationExpiresAt: null,
            avatarMediaId: null,
        }, tx);
        await this.privacyService.ensureSettingsForUser(newUser.id, tx);
        await this.notificationsSettingsService.ensureSettingsForUser(newUser.id, tx);
        return newUser;
    }
};
exports.GoogleUserCreationService = GoogleUserCreationService;
exports.GoogleUserCreationService = GoogleUserCreationService = GoogleUserCreationService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [user_auth_account_service_1.UserAuthAccountService,
        privacy_service_1.PrivacyService,
        notifications_settings_service_1.NotificationsSettingsService])
], GoogleUserCreationService);
//# sourceMappingURL=google-user-creation.service.js.map