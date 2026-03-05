"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersModule = void 0;
const common_1 = require("@nestjs/common");
const prisma_module_1 = require("../prisma/prisma.module");
const users_service_1 = require("./users.service");
const users_repository_1 = require("./repositories/users.repository");
const user_auth_account_service_1 = require("./features/credentials/user-auth-account.service");
const user_auth_password_service_1 = require("./features/credentials/user-auth-password.service");
const user_auth_email_service_1 = require("./features/credentials/user-auth-email.service");
const profile_module_1 = require("./features/profile/profile.module");
const account_module_1 = require("./features/account/account.module");
const search_module_1 = require("./features/search/search.module");
let UsersModule = class UsersModule {
};
exports.UsersModule = UsersModule;
exports.UsersModule = UsersModule = __decorate([
    (0, common_1.Module)({
        imports: [prisma_module_1.PrismaModule, profile_module_1.ProfileModule, account_module_1.AccountModule, search_module_1.SearchModule],
        providers: [
            users_service_1.UsersService,
            users_repository_1.UsersRepository,
            user_auth_account_service_1.UserAuthAccountService,
            user_auth_password_service_1.UserAuthPasswordService,
            user_auth_email_service_1.UserAuthEmailService,
        ],
        exports: [
            users_service_1.UsersService,
            users_repository_1.UsersRepository,
            user_auth_account_service_1.UserAuthAccountService,
            user_auth_password_service_1.UserAuthPasswordService,
            user_auth_email_service_1.UserAuthEmailService,
        ],
    })
], UsersModule);
//# sourceMappingURL=users.module.js.map