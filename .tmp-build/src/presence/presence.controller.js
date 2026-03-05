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
exports.PresenceController = void 0;
const common_1 = require("@nestjs/common");
const user_state_service_1 = require("./services/user-state.service");
const current_user_decorator_1 = require("src/auth/decorators/current-user.decorator");
const jwt_auth_guard_1 = require("src/auth/guards/jwt-auth.guard");
const jwt_session_guard_1 = require("src/auth/guards/jwt-session.guard");
let PresenceController = class PresenceController {
    userStateService;
    constructor(userStateService) {
        this.userStateService = userStateService;
    }
    async getUserPresence(user, userId) {
        return await this.userStateService.getUserState(user.id, userId);
    }
};
exports.PresenceController = PresenceController;
__decorate([
    (0, common_1.Get)(':userId'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, jwt_session_guard_1.JwtSessionGuard),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], PresenceController.prototype, "getUserPresence", null);
exports.PresenceController = PresenceController = __decorate([
    (0, common_1.Controller)('presence'),
    __metadata("design:paramtypes", [user_state_service_1.UserStateService])
], PresenceController);
//# sourceMappingURL=presence.controller.js.map