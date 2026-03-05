"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MESSAGE_RATE_LIMITS = void 0;
exports.MESSAGE_RATE_LIMITS = {
    createMessage: {
        keyPrefix: 'messages:create',
        limit: 60,
        windowSeconds: 60,
    },
};
//# sourceMappingURL=rate-limit.constants.js.map