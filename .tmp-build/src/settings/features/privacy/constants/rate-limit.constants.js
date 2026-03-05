"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UPDATE_PRIVACY_SETTINGS_RATE_LIMITS = void 0;
exports.UPDATE_PRIVACY_SETTINGS_RATE_LIMITS = {
    updatePrivacySettings: {
        keyPrefix: 'privacy:settings:update',
        limit: 30,
        windowSeconds: 60 * 60 * 24,
    },
};
//# sourceMappingURL=rate-limit.constants.js.map