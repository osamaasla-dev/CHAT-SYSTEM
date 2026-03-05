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
var GoogleUserResolverService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.GoogleUserResolverService = void 0;
const common_1 = require("@nestjs/common");
const users_service_1 = require("src/users/users.service");
const client_1 = require("@prisma/client");
const user_auth_email_service_1 = require("src/users/features/credentials/user-auth-email.service");
const user_auth_account_service_1 = require("src/users/features/credentials/user-auth-account.service");
const google_user_status_service_1 = require("./google-user-status.service");
const google_provider_record_service_1 = require("./google-provider-record.service");
const google_user_creation_service_1 = require("./google-user-creation.service");
const auth_provider_repository_1 = require("../repository/auth-provider.repository");
let GoogleUserResolverService = GoogleUserResolverService_1 = class GoogleUserResolverService {
    authProviderRepository;
    usersService;
    userAuthEmailService;
    userAuthAccountService;
    googleUserStatusService;
    googleProviderRecordService;
    googleUserCreationService;
    logger = new common_1.Logger(GoogleUserResolverService_1.name);
    constructor(authProviderRepository, usersService, userAuthEmailService, userAuthAccountService, googleUserStatusService, googleProviderRecordService, googleUserCreationService) {
        this.authProviderRepository = authProviderRepository;
        this.usersService = usersService;
        this.userAuthEmailService = userAuthEmailService;
        this.userAuthAccountService = userAuthAccountService;
        this.googleUserStatusService = googleUserStatusService;
        this.googleProviderRecordService = googleProviderRecordService;
        this.googleUserCreationService = googleUserCreationService;
    }
    async resolveUser(profile, tx) {
        this.logger.log('provider lookup: start');
        const existingProvider = await this.authProviderRepository.findByProvider(client_1.AuthProviderType.GOOGLE, profile.sub, tx);
        if (existingProvider) {
            this.logger.log('provider found, loading linked user');
            const linkedUser = await this.usersService.findById(existingProvider.userId, tx);
            if (!linkedUser) {
                this.logger.error('Google provider linked user not found', {
                    providerId: existingProvider.providerId,
                });
                throw new common_1.UnauthorizedException('Linked account not found');
            }
            this.googleUserStatusService.ensureUserActive(linkedUser);
            const ensuredUser = await this.googleUserStatusService.ensureUserVerified(linkedUser, tx);
            await this.googleProviderRecordService.touchProviderRecord(profile, tx);
            await this.userAuthAccountService.updateLastLoginAt(ensuredUser.id);
            return ensuredUser;
        }
        this.logger.log('provider not found, resolving by email');
        const existingUser = await this.userAuthEmailService.findByEmail(profile.email, tx);
        if (existingUser) {
            this.googleUserStatusService.ensureUserActive(existingUser);
            const ensuredUser = await this.googleUserStatusService.ensureUserVerified(existingUser, tx);
            await this.googleProviderRecordService.createProviderRecord(ensuredUser.id, profile, tx);
            await this.userAuthAccountService.updateLastLoginAt(ensuredUser.id);
            return ensuredUser;
        }
        this.logger.log('no user found by email, creating new user');
        const newUser = await this.googleUserCreationService.createUserFromGoogleProfile(profile, tx);
        await this.googleProviderRecordService.createProviderRecord(newUser.id, profile, tx);
        await this.userAuthAccountService.updateLastLoginAt(newUser.id);
        return newUser;
    }
};
exports.GoogleUserResolverService = GoogleUserResolverService;
exports.GoogleUserResolverService = GoogleUserResolverService = GoogleUserResolverService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [auth_provider_repository_1.AuthProviderRepository,
        users_service_1.UsersService,
        user_auth_email_service_1.UserAuthEmailService,
        user_auth_account_service_1.UserAuthAccountService,
        google_user_status_service_1.GoogleUserStatusService,
        google_provider_record_service_1.GoogleProviderRecordService,
        google_user_creation_service_1.GoogleUserCreationService])
], GoogleUserResolverService);
//# sourceMappingURL=google-user-resolver.service.js.map