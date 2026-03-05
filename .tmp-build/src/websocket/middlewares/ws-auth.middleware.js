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
Object.defineProperty(exports, "__esModule", { value: true });
exports.createWsAuthMiddleware = createWsAuthMiddleware;
const cookie = __importStar(require("cookie"));
function createWsAuthMiddleware(accessTokenService, sessionRevocationService) {
    return async (socket, next) => {
        const cookies = cookie.parse(socket.handshake.headers.cookie || '');
        const token = cookies['access_token'];
        if (!token) {
            return next(new Error('UNAUTHORIZED'));
        }
        try {
            const payload = accessTokenService.verify(token);
            socket.user = {
                id: payload.sub,
                email: payload.email,
                role: payload.role,
                sessionId: payload.sessionId,
            };
            const session = await sessionRevocationService.findSessionById(socket.user.sessionId);
            if (!session || session.revokedAt) {
                return next(new Error('UNAUTHORIZED'));
            }
            return next();
        }
        catch {
            return next(new Error('UNAUTHORIZED'));
        }
    };
}
//# sourceMappingURL=ws-auth.middleware.js.map