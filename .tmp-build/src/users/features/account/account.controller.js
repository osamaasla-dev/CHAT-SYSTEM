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
exports.AccountController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("src/auth/guards/jwt-auth.guard");
const jwt_session_guard_1 = require("src/auth/guards/jwt-session.guard");
const delete_account_service_1 = require("./services/delete-account.service");
const current_user_decorator_1 = require("src/auth/decorators/current-user.decorator");
const cancel_delete_account_service_1 = require("./services/cancel-delete-account.service");
const deactivate_account_service_1 = require("./services/deactivate-account.service");
const reactivate_account_service_1 = require("./services/reactivate-account.service");
let AccountController = class AccountController {
    deleteAccountService;
    cancelDeleteAccountService;
    deactivateAccountService;
    reactivateAccountService;
    constructor(deleteAccountService, cancelDeleteAccountService, deactivateAccountService, reactivateAccountService) {
        this.deleteAccountService = deleteAccountService;
        this.cancelDeleteAccountService = cancelDeleteAccountService;
        this.deactivateAccountService = deactivateAccountService;
        this.reactivateAccountService = reactivateAccountService;
    }
    async deleteAccount(user) {
        await this.deleteAccountService.execute(user.id);
    }
    async cancelDelete(user) {
        await this.cancelDeleteAccountService.execute(user.id);
    }
    async deactivate(user) {
        await this.deactivateAccountService.execute(user.id);
    }
    async reactivate(user) {
        await this.reactivateAccountService.execute(user.id);
    }
};
exports.AccountController = AccountController;
__decorate([
    (0, common_1.Delete)('delete'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, jwt_session_guard_1.JwtSessionGuard),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AccountController.prototype, "deleteAccount", null);
__decorate([
    (0, common_1.Patch)('delete/cancel'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, jwt_session_guard_1.JwtSessionGuard),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AccountController.prototype, "cancelDelete", null);
__decorate([
    (0, common_1.Patch)('deactive'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, jwt_session_guard_1.JwtSessionGuard),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AccountController.prototype, "deactivate", null);
__decorate([
    (0, common_1.Patch)('reactive'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, jwt_session_guard_1.JwtSessionGuard),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AccountController.prototype, "reactivate", null);
exports.AccountController = AccountController = __decorate([
    (0, common_1.Controller)('account'),
    __metadata("design:paramtypes", [delete_account_service_1.DeleteAccountService,
        cancel_delete_account_service_1.CancelDeleteAccountService,
        deactivate_account_service_1.DeactivateAccountService,
        reactivate_account_service_1.ReactivateAccountService])
], AccountController);
//# sourceMappingURL=account.controller.js.map