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
var GoogleProviderRecordService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.GoogleProviderRecordService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const auth_provider_repository_1 = require("../repository/auth-provider.repository");
let GoogleProviderRecordService = GoogleProviderRecordService_1 = class GoogleProviderRecordService {
    authProviderRepository;
    logger = new common_1.Logger(GoogleProviderRecordService_1.name);
    constructor(authProviderRepository) {
        this.authProviderRepository = authProviderRepository;
    }
    async touchProviderRecord(profile, tx) {
        this.logger.log('update google provider timestamp');
        await this.authProviderRepository.update({
            provider_providerId: {
                provider: client_1.AuthProviderType.GOOGLE,
                providerId: profile.sub,
            },
        }, {
            updatedAt: new Date(),
        }, tx);
    }
    async createProviderRecord(userId, profile, tx) {
        this.logger.log('create google provider record');
        await this.authProviderRepository.create({
            provider: client_1.AuthProviderType.GOOGLE,
            providerId: profile.sub,
            userId,
            createdAt: new Date(),
            updatedAt: new Date(),
        }, tx);
    }
};
exports.GoogleProviderRecordService = GoogleProviderRecordService;
exports.GoogleProviderRecordService = GoogleProviderRecordService = GoogleProviderRecordService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [auth_provider_repository_1.AuthProviderRepository])
], GoogleProviderRecordService);
//# sourceMappingURL=google-provider-record.service.js.map