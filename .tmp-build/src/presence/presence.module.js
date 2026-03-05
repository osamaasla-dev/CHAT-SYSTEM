"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PresenceModule = void 0;
const common_1 = require("@nestjs/common");
const redis_module_1 = require("src/redis/redis.module");
const session_presence_service_1 = require("./services/session-presence.service");
const user_presence_service_1 = require("./services/user-presence.service");
const user_state_service_1 = require("./services/user-state.service");
const presence_controller_1 = require("./presence.controller");
const sessions_module_1 = require("src/sessions/sessions.module");
const blocks_module_1 = require("src/blocks/blocks.module");
const privacy_module_1 = require("src/settings/features/privacy/privacy.module");
let PresenceModule = class PresenceModule {
};
exports.PresenceModule = PresenceModule;
exports.PresenceModule = PresenceModule = __decorate([
    (0, common_1.Module)({
        imports: [redis_module_1.RedisModule, sessions_module_1.SessionsModule, blocks_module_1.BlocksModule, privacy_module_1.PrivacyModule],
        controllers: [presence_controller_1.PresenceController],
        providers: [session_presence_service_1.SessionPresenceService, user_presence_service_1.UserPresenceService, user_state_service_1.UserStateService],
        exports: [session_presence_service_1.SessionPresenceService, user_presence_service_1.UserPresenceService, user_state_service_1.UserStateService],
    })
], PresenceModule);
//# sourceMappingURL=presence.module.js.map