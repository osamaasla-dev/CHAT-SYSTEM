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
exports.WsSessionGuard = void 0;
const common_1 = require("@nestjs/common");
const session_revocation_service_1 = require("src/sessions/services/session-revocation.service");
let WsSessionGuard = class WsSessionGuard {
    sessionRevocationService;
    constructor(sessionRevocationService) {
        this.sessionRevocationService = sessionRevocationService;
    }
    async canActivate(context) {
        const client = context.switchToWs().getClient();
        const sessionId = client.user?.sessionId;
        if (!sessionId) {
            this.unauthorized(client, 'NO_SESSION');
            return false;
        }
        const session = await this.sessionRevocationService.findSessionById(sessionId);
        if (!session || session.revokedAt) {
            this.unauthorized(client, 'SESSION_REVOKED');
            return false;
        }
        return true;
    }
    unauthorized(client, reason) {
        client.emit('unauthorized', { reason });
        client.disconnect();
    }
};
exports.WsSessionGuard = WsSessionGuard;
exports.WsSessionGuard = WsSessionGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [session_revocation_service_1.SessionRevocationService])
], WsSessionGuard);
//# sourceMappingURL=ws-session.guard.js.map