"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.computeRefreshExpiryDate = void 0;
const session_constants_1 = require("../constants/session.constants");
const computeRefreshExpiryDate = () => {
    const expiresAt = new Date();
    expiresAt.setTime(expiresAt.getTime() + session_constants_1.REFRESH_TOKEN_TTL_MS);
    return expiresAt;
};
exports.computeRefreshExpiryDate = computeRefreshExpiryDate;
//# sourceMappingURL=expiry.util.js.map