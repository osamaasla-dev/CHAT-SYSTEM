"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EMAIL_RATE_LIMITS = void 0;
exports.EMAIL_RATE_LIMITS = {
    CHANGE_EMAIL: {
        keyPrefix: 'rate:change-email',
        limit: 3,
        windowSeconds: 10 * 60,
    },
    VERIFY_EMAIL: {
        keyPrefix: 'rate:verify-email',
        limit: 3,
        windowSeconds: 10 * 60,
    },
};
//# sourceMappingURL=rate-limit.constants.js.map