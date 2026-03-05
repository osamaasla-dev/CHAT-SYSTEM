"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProfileModule = void 0;
const common_1 = require("@nestjs/common");
const profile_controller_1 = require("./profile.controller");
const get_my_profile_service_1 = require("./services/get-my-profile.service");
const users_module_1 = require("src/users/users.module");
const change_profile_name_service_1 = require("./services/change-profile-name.service");
const media_module_1 = require("src/media/media.module");
const change_profile_avatar_service_1 = require("./services/change-profile-avatar.service");
const delete_profile_avatar_service_1 = require("./services/delete-profile-avatar.service");
const common_module_1 = require("src/common/common.module");
const sessions_module_1 = require("src/sessions/sessions.module");
const can_view_avatar_via_users_repo_service_1 = require("./services/can-view-avatar-via-users-repo.service");
const prisma_module_1 = require("src/prisma/prisma.module");
let ProfileModule = class ProfileModule {
};
exports.ProfileModule = ProfileModule;
exports.ProfileModule = ProfileModule = __decorate([
    (0, common_1.Module)({
        imports: [
            prisma_module_1.PrismaModule,
            sessions_module_1.SessionsModule,
            common_module_1.CommonModule,
            (0, common_1.forwardRef)(() => users_module_1.UsersModule),
            media_module_1.MediaModule,
        ],
        controllers: [profile_controller_1.ProfileController],
        providers: [
            get_my_profile_service_1.GetMyProfileService,
            change_profile_name_service_1.ChangeProfileNameService,
            change_profile_avatar_service_1.ChangeProfileAvatarService,
            delete_profile_avatar_service_1.DeleteProfileAvatarService,
            can_view_avatar_via_users_repo_service_1.CanViewAvatarViaUsersRepoService,
        ],
        exports: [can_view_avatar_via_users_repo_service_1.CanViewAvatarViaUsersRepoService],
    })
], ProfileModule);
//# sourceMappingURL=profile.module.js.map