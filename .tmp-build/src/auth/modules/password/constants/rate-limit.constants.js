"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PASSWORD_RATE_LIMITS = void 0;
exports.PASSWORD_RATE_LIMITS = {
    PASSWORD_CHANGE: {
        keyPrefix: 'rate:password-change',
        limit: 10,
        windowSeconds: 60 * 60 * 24,
    },
    PASSWORD_RESET_REQUEST: {
        keyPrefix: 'rate:password-reset-request',
        limit: 10,
        windowSeconds: 60 * 60 * 24,
    },
    PASSWORD_RESET: {
        keyPrefix: 'rate:password-reset',
        limit: 10,
        windowSeconds: 60 * 60 * 24,
    },
};
//# sourceMappingURL=rate-limit.constants.js.map