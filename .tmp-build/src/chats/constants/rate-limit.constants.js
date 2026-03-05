"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CHAT_RATE_LIMITS = void 0;
exports.CHAT_RATE_LIMITS = {
    deleteChat: {
        keyPrefix: 'chats:delete',
        limit: 30,
        windowSeconds: 60,
    },
    clearChat: {
        keyPrefix: 'chats:clear',
        limit: 30,
        windowSeconds: 60,
    },
    muteChat: {
        keyPrefix: 'chats:mute',
        limit: 60,
        windowSeconds: 60,
    },
};
//# sourceMappingURL=rate-limit.constants.js.map