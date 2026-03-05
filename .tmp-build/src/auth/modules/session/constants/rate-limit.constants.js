"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SESSION_RATE_LIMITS = void 0;
exports.SESSION_RATE_LIMITS = {
    REFRESH: {
        keyPrefix: 'rate:refresh-tokens',
        limit: 10,
        windowSeconds: 5 * 60,
    },
    INTROSPECTION: {
        keyPrefix: 'rate:token-introspection',
        limit: 30,
        windowSeconds: 5 * 60,
    },
};
//# sourceMappingURL=rate-limit.constants.js.map