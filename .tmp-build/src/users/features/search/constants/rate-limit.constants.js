"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SEARCH_RATE_LIMITS = void 0;
exports.SEARCH_RATE_LIMITS = {
    searchByUsername: {
        keyPrefix: 'search:user:username',
        limit: 30,
        windowSeconds: 60,
    },
};
//# sourceMappingURL=rate-limit.constants.js.map