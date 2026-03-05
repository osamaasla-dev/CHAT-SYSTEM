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
exports.ProfileController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("src/auth/guards/jwt-auth.guard");
const jwt_session_guard_1 = require("src/auth/guards/jwt-session.guard");
const get_my_profile_service_1 = require("./services/get-my-profile.service");
const current_user_decorator_1 = require("src/auth/decorators/current-user.decorator");
const change_profile_name_service_1 = require("./services/change-profile-name.service");
const change_name_dto_1 = require("./dto/change-name.dto");
const change_profile_avatar_service_1 = require("./services/change-profile-avatar.service");
const delete_profile_avatar_service_1 = require("./services/delete-profile-avatar.service");
const change_avatar_dto_1 = require("./dto/change-avatar.dto");
let ProfileController = class ProfileController {
    getMyProfileService;
    changeProfileNameService;
    changeProfileAvatarService;
    deleteProfileAvatarService;
    constructor(getMyProfileService, changeProfileNameService, changeProfileAvatarService, deleteProfileAvatarService) {
        this.getMyProfileService = getMyProfileService;
        this.changeProfileNameService = changeProfileNameService;
        this.changeProfileAvatarService = changeProfileAvatarService;
        this.deleteProfileAvatarService = deleteProfileAvatarService;
    }
    async getMe(user) {
        return this.getMyProfileService.getByUserId(user.id);
    }
    async changeName(user, body) {
        await this.changeProfileNameService.execute(user.id, body.name);
    }
    async changeAvatar(user, body) {
        return this.changeProfileAvatarService.execute({
            userId: user.id,
            avatarMediaId: body.avatarMediaId,
        });
    }
    async deleteAvatar(user) {
        await this.deleteProfileAvatarService.execute(user.id);
    }
};
exports.ProfileController = ProfileController;
__decorate([
    (0, common_1.Get)('me'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ProfileController.prototype, "getMe", null);
__decorate([
    (0, common_1.Patch)('name/change'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, change_name_dto_1.ChangeNameDto]),
    __metadata("design:returntype", Promise)
], ProfileController.prototype, "changeName", null);
__decorate([
    (0, common_1.Patch)('avatar/change'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, change_avatar_dto_1.ChangeAvatarDto]),
    __metadata("design:returntype", Promise)
], ProfileController.prototype, "changeAvatar", null);
__decorate([
    (0, common_1.Delete)('avatar/delete'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ProfileController.prototype, "deleteAvatar", null);
exports.ProfileController = ProfileController = __decorate([
    (0, common_1.Controller)('profile'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, jwt_session_guard_1.JwtSessionGuard),
    __metadata("design:paramtypes", [get_my_profile_service_1.GetMyProfileService,
        change_profile_name_service_1.ChangeProfileNameService,
        change_profile_avatar_service_1.ChangeProfileAvatarService,
        delete_profile_avatar_service_1.DeleteProfileAvatarService])
], ProfileController);
//# sourceMappingURL=profile.controller.js.map