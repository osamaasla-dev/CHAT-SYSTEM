"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SearchModule = void 0;
const common_1 = require("@nestjs/common");
const search_controller_1 = require("./search.controller");
const sessions_module_1 = require("src/sessions/sessions.module");
const search_user_by_username_service_1 = require("./services/search-user-by-username.service");
const users_module_1 = require("src/users/users.module");
const common_2 = require("@nestjs/common");
const common_module_1 = require("src/common/common.module");
const profile_module_1 = require("src/users/features/profile/profile.module");
const media_module_1 = require("src/media/media.module");
let SearchModule = class SearchModule {
};
exports.SearchModule = SearchModule;
exports.SearchModule = SearchModule = __decorate([
    (0, common_1.Module)({
        imports: [
            (0, common_2.forwardRef)(() => users_module_1.UsersModule),
            sessions_module_1.SessionsModule,
            common_module_1.CommonModule,
            profile_module_1.ProfileModule,
            media_module_1.MediaModule,
        ],
        controllers: [search_controller_1.SearchController],
        providers: [search_user_by_username_service_1.SearchUserByUsernameService],
    })
], SearchModule);
//# sourceMappingURL=search.module.js.map