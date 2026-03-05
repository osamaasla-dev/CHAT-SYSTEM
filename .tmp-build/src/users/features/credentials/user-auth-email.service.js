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
exports.UserAuthEmailService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const users_repository_1 = require("../../repositories/users.repository");
const users_service_1 = require("../../users.service");
let UserAuthEmailService = class UserAuthEmailService {
    usersRepository;
    usersService;
    constructor(usersRepository, usersService) {
        this.usersRepository = usersRepository;
        this.usersService = usersService;
    }
    async findByEmail(email, tx) {
        return this.usersRepository.findUnique({ email }, tx);
    }
    async findByVerificationTokenDigest(digest, tx) {
        return this.usersRepository.findUnique({ emailVerificationToken: digest }, tx);
    }
    async findByPendingEmail(email, tx) {
        return this.usersRepository.findUnique({ pendingEmail: email }, tx);
    }
    async markEmailVerified(userId, tx) {
        const user = await this.usersService.ensureUserExists(userId, tx);
        return await this.usersRepository.update({ id: userId }, {
            email: user.pendingEmail ?? user.email,
            pendingEmail: null,
            emailVerifiedAt: new Date(),
            emailVerificationToken: null,
            emailVerificationExpiresAt: null,
            status: client_1.UserStatus.ACTIVE,
        }, tx);
    }
    async updateEmailVerificationToken(userId, digest, expiresAt, tx) {
        return await this.usersRepository.update({ id: userId }, {
            emailVerificationToken: digest,
            emailVerificationExpiresAt: expiresAt,
            emailVerifiedAt: null,
        }, tx);
    }
    async changeEmail(userId, params, tx) {
        const user = await this.usersService.ensureUserExists(userId, tx);
        if (user.email === params.pendingEmail) {
            throw new common_1.BadRequestException('New email must be different');
        }
        const existingUser = await this.findByEmail(params.pendingEmail, tx);
        if (existingUser && existingUser.id !== userId) {
            throw new common_1.ConflictException('Email already in use');
        }
        const pendingEmailOwner = await this.findByPendingEmail(params.pendingEmail, tx);
        if (pendingEmailOwner && pendingEmailOwner.id !== userId) {
            throw new common_1.ConflictException('Email already in use');
        }
        return this.usersRepository.update({ id: userId }, {
            pendingEmail: params.pendingEmail,
            emailVerificationToken: params.verificationDigest,
            emailVerificationExpiresAt: params.verificationExpiresAt,
        }, tx);
    }
};
exports.UserAuthEmailService = UserAuthEmailService;
exports.UserAuthEmailService = UserAuthEmailService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [users_repository_1.UsersRepository,
        users_service_1.UsersService])
], UserAuthEmailService);
//# sourceMappingURL=user-auth-email.service.js.map