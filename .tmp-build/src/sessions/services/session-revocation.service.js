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
exports.SessionRevocationService = void 0;
const common_1 = require("@nestjs/common");
const session_repository_1 = require("../repositories/session.repository");
let SessionRevocationService = class SessionRevocationService {
    sessionRepository;
    constructor(sessionRepository) {
        this.sessionRepository = sessionRepository;
    }
    revokeSession(sessionId, tx) {
        return this.sessionRepository.update({ id: sessionId }, { revokedAt: new Date() }, tx);
    }
    revokeAllSessionsForUser(userId) {
        return this.sessionRepository.updateMany({ userId, revokedAt: null }, { revokedAt: new Date() });
    }
    revokeAllOtherSessions(userId, activeSessionId) {
        return this.sessionRepository.updateMany({ userId, revokedAt: null, id: { not: activeSessionId } }, { revokedAt: new Date() });
    }
    findSessionById(sessionId) {
        return this.sessionRepository.findUnique({ id: sessionId });
    }
};
exports.SessionRevocationService = SessionRevocationService;
exports.SessionRevocationService = SessionRevocationService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [session_repository_1.SessionRepository])
], SessionRevocationService);
//# sourceMappingURL=session-revocation.service.js.map