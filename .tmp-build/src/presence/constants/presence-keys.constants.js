"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PRESENCE_KEYS = void 0;
exports.PRESENCE_KEYS = {
    session: (sessionId) => `presence:session:${sessionId}`,
    userSessions: (userId) => `presence:user:${userId}:sessions`,
    userState: (userId) => `presence:user:${userId}:state`,
};
//# sourceMappingURL=presence-keys.constants.js.map