"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BLOCK_RATE_LIMITS = void 0;
exports.BLOCK_RATE_LIMITS = {
    createBlock: {
        keyPrefix: 'blocks:create',
        limit: 30,
        windowSeconds: 60,
    },
    deleteBlock: {
        keyPrefix: 'blocks:delete',
        limit: 20,
        windowSeconds: 60,
    },
};
//# sourceMappingURL=rate-limit.constants.js.map