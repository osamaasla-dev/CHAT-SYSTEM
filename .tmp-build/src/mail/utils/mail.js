"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildVerificationUrl = buildVerificationUrl;
function buildVerificationUrl(token, url) {
    const verificationUrl = `${url}?token=${token}`;
    return verificationUrl;
}
//# sourceMappingURL=mail.js.map