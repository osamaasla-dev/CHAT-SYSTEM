"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ACCOUNT_RATE_LIMITS = void 0;
exports.ACCOUNT_RATE_LIMITS = {
    deleteAccount: {
        keyPrefix: 'account:delete',
        limit: 10,
        windowSeconds: 60 * 60 * 24,
    },
    cancelDelete: {
        keyPrefix: 'account:delete:cancel',
        limit: 10,
        windowSeconds: 60 * 60 * 24,
    },
    deactivateAccount: {
        keyPrefix: 'account:deactivate',
        limit: 10,
        windowSeconds: 60 * 60 * 24,
    },
    reactivateAccount: {
        keyPrefix: 'account:reactivate',
        limit: 10,
        windowSeconds: 60 * 60 * 24,
    },
};
//# sourceMappingURL=rate-limit.constants.js.map