"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var SessionLifecycleService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SessionLifecycleService = void 0;
const common_1 = require("@nestjs/common");
const bcrypt = __importStar(require("bcrypt"));
const expiry_util_1 = require("../utils/expiry.util");
const session_repository_1 = require("../repositories/session.repository");
const session_revocation_service_1 = require("./session-revocation.service");
let SessionLifecycleService = SessionLifecycleService_1 = class SessionLifecycleService {
    sessionRepository;
    sessionRevocationService;
    logger = new common_1.Logger(SessionLifecycleService_1.name);
    constructor(sessionRepository, sessionRevocationService) {
        this.sessionRepository = sessionRepository;
        this.sessionRevocationService = sessionRevocationService;
    }
    createSession(userId, context, tx) {
        const expiresAt = (0, expiry_util_1.computeRefreshExpiryDate)();
        const contextSnapshot = context ?? {};
        return this.sessionRepository.create({
            userId,
            expiresAt,
            ip: contextSnapshot.ip,
            userAgent: contextSnapshot.userAgent,
        }, tx);
    }
    async persistRefreshToken(sessionId, refreshToken, currentRefreshVersion, context, tx) {
        const hashedRefreshToken = await bcrypt.hash(refreshToken, 10);
        const contextSnapshot = context ?? {};
        const updateResult = await this.sessionRepository.updateMany({
            id: sessionId,
            refreshVersion: currentRefreshVersion,
        }, {
            hashedRefreshToken,
            expiresAt: (0, expiry_util_1.computeRefreshExpiryDate)(),
            refreshVersion: { increment: 1 },
            ip: contextSnapshot.ip,
            userAgent: contextSnapshot.userAgent,
        }, tx);
        if (updateResult.count === 0) {
            this.logger.warn('Session version mismatch, revoking session');
            await this.sessionRevocationService.revokeSession(sessionId, tx);
            throw new common_1.UnauthorizedException('Session version mismatch');
        }
    }
};
exports.SessionLifecycleService = SessionLifecycleService;
exports.SessionLifecycleService = SessionLifecycleService = SessionLifecycleService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [session_repository_1.SessionRepository,
        session_revocation_service_1.SessionRevocationService])
], SessionLifecycleService);
//# sourceMappingURL=session-lifecycle.service.js.map