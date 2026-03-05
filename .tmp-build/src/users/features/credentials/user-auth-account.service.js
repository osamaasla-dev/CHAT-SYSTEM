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
exports.UserAuthAccountService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const users_repository_1 = require("../../repositories/users.repository");
const users_service_1 = require("../../users.service");
const username_1 = require("../../utils/username");
let UserAuthAccountService = class UserAuthAccountService {
    usersRepository;
    usersService;
    constructor(usersRepository, usersService) {
        this.usersRepository = usersRepository;
        this.usersService = usersService;
    }
    createUser(data, tx) {
        return this.usersRepository.create(data, tx);
    }
    async refreshPendingUser(params) {
        const { userId, name, hashedPassword, verificationDigest, verificationExpiresAt, tx, } = params;
        await this.usersService.ensureUserExists(userId, tx);
        return this.usersRepository.update({ id: userId }, {
            name,
            password: hashedPassword,
            status: client_1.UserStatus.PENDING,
            emailVerificationToken: verificationDigest,
            emailVerificationExpiresAt: verificationExpiresAt,
            emailVerifiedAt: null,
            pendingEmail: null,
        }, tx);
    }
    async generateUniqueUsername(name) {
        const base = (0, username_1.normalizeNameForUsername)(name);
        const suffix = Date.now().toString().slice(-6);
        let candidate = `${base}${suffix}`;
        let counter = 0;
        while (await this.usersService.findByUsername(candidate)) {
            counter += 1;
            candidate = `${base}${suffix}${counter}`;
        }
        return candidate;
    }
    async updateLastLoginAt(userId, date = new Date(), tx) {
        await this.usersService.ensureUserExists(userId, tx);
        return this.usersRepository.update({ id: userId }, {
            lastLoginAt: date,
        }, tx);
    }
};
exports.UserAuthAccountService = UserAuthAccountService;
exports.UserAuthAccountService = UserAuthAccountService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [users_repository_1.UsersRepository,
        users_service_1.UsersService])
], UserAuthAccountService);
//# sourceMappingURL=user-auth-account.service.js.map