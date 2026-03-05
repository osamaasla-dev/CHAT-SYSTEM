"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CONTACTS_RATE_LIMITS = void 0;
exports.CONTACTS_RATE_LIMITS = {
    createContact: {
        keyPrefix: 'contacts:create',
        limit: 60,
        windowSeconds: 60,
    },
    deleteContact: {
        keyPrefix: 'contacts:delete',
        limit: 60,
        windowSeconds: 60,
    },
};
//# sourceMappingURL=rate-limit.constants.js.map