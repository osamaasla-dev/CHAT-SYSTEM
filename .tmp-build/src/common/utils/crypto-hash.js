"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cryptoHash = cryptoHash;
exports.generateToken = generateToken;
const crypto_1 = require("crypto");
function cryptoHash(token) {
    return (0, crypto_1.createHash)('sha256').update(token).digest('hex');
}
function generateToken() {
    const rawToken = (0, crypto_1.randomBytes)(32).toString('hex');
    const digest = cryptoHash(rawToken);
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    return { rawToken, digest, expiresAt };
}
//# sourceMappingURL=crypto-hash.js.map