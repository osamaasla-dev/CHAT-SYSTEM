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
exports.BlocksController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("src/auth/guards/jwt-auth.guard");
const jwt_session_guard_1 = require("src/auth/guards/jwt-session.guard");
const current_user_decorator_1 = require("src/auth/decorators/current-user.decorator");
const get_blocked_users_service_1 = require("./services/get-blocked-users.service");
const get_blocked_users_dto_1 = require("./dto/get-blocked-users.dto");
const get_blocked_users_count_service_1 = require("./services/get-blocked-users-count.service");
const delete_block_service_1 = require("./services/delete-block.service");
const create_block_service_1 = require("./services/create-block.service");
let BlocksController = class BlocksController {
    getBlockedUsersService;
    getBlockedUsersCountService;
    deleteBlockService;
    createBlockService;
    constructor(getBlockedUsersService, getBlockedUsersCountService, deleteBlockService, createBlockService) {
        this.getBlockedUsersService = getBlockedUsersService;
        this.getBlockedUsersCountService = getBlockedUsersCountService;
        this.deleteBlockService = deleteBlockService;
        this.createBlockService = createBlockService;
    }
    async getMyBlockedUsers(user, query) {
        return await this.getBlockedUsersService.execute({
            userId: user.id,
            cursor: query.cursor,
            limit: query.limit,
        });
    }
    async getMyBlockedUsersCount(user) {
        return await this.getBlockedUsersCountService.execute(user.id);
    }
    async createBlock(user, blockedUserId) {
        return await this.createBlockService.execute(user.id, blockedUserId);
    }
    async deleteBlock(user, blockedUserId) {
        return await this.deleteBlockService.execute(user.id, blockedUserId);
    }
};
exports.BlocksController = BlocksController;
__decorate([
    (0, common_1.Get)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, jwt_session_guard_1.JwtSessionGuard),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, get_blocked_users_dto_1.GetBlockedUsersDto]),
    __metadata("design:returntype", Promise)
], BlocksController.prototype, "getMyBlockedUsers", null);
__decorate([
    (0, common_1.Get)('count'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, jwt_session_guard_1.JwtSessionGuard),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BlocksController.prototype, "getMyBlockedUsersCount", null);
__decorate([
    (0, common_1.Post)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, jwt_session_guard_1.JwtSessionGuard),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)('blockedUserId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], BlocksController.prototype, "createBlock", null);
__decorate([
    (0, common_1.Delete)(':blockedUserId'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, jwt_session_guard_1.JwtSessionGuard),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('blockedUserId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], BlocksController.prototype, "deleteBlock", null);
exports.BlocksController = BlocksController = __decorate([
    (0, common_1.Controller)('blocks'),
    __metadata("design:paramtypes", [get_blocked_users_service_1.GetBlockedUsersService,
        get_blocked_users_count_service_1.GetBlockedUsersCountService,
        delete_block_service_1.DeleteBlockService,
        create_block_service_1.CreateBlockService])
], BlocksController);
//# sourceMappingURL=blocks.controller.js.map