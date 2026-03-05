"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.clearCookie = exports.setCookie = exports.deleteExistingChallengeForUser = exports.resolveTempSessionPayload = exports.generateNumericCode = exports.buildUserPointerKey = exports.buildChallengeKey = exports.MFA_TEMP_SESSION_COOKIE = exports.MFA_TOKEN_COOKIE = void 0;
const common_1 = require("@nestjs/common");
const crypto_1 = require("crypto");
const mfa_constants_1 = require("../constants/mfa.constants");
const crypto_hash_1 = require("src/common/utils/crypto-hash");
exports.MFA_TOKEN_COOKIE = 'mfa_token';
exports.MFA_TEMP_SESSION_COOKIE = 'temp_session_id';
const buildChallengeKey = (digest) => `${mfa_constants_1.MFA_CHALLENGE_NAMESPACE}:${digest}`;
exports.buildChallengeKey = buildChallengeKey;
const buildUserPointerKey = (userId) => `${mfa_constants_1.MFA_USER_POINTER_NAMESPACE}:${userId}`;
exports.buildUserPointerKey = buildUserPointerKey;
const generateNumericCode = (length = mfa_constants_1.MFA_CODE_LENGTH) => {
    const bytes = (0, crypto_1.randomBytes)(length);
    let code = '';
    for (let i = 0; i < length; i += 1) {
        code += (bytes[i] % 10).toString();
    }
    return code;
};
exports.generateNumericCode = generateNumericCode;
const resolveTempSessionPayload = async ({ request, redisService, }) => {
    const tempSessionId = request?.cookies?.[exports.MFA_TEMP_SESSION_COOKIE];
    if (!tempSessionId) {
        throw new common_1.BadRequestException('INVALID_MFA_TOKEN');
    }
    const hashedTempSessionId = (0, crypto_hash_1.cryptoHash)(tempSessionId);
    const userPayload = await redisService.get(hashedTempSessionId);
    if (!userPayload) {
        throw new common_1.BadRequestException('INVALID_MFA_TOKEN');
    }
    return {
        payload: userPayload,
        hashedTempSessionId,
        tempSessionId,
    };
};
exports.resolveTempSessionPayload = resolveTempSessionPayload;
const deleteExistingChallengeForUser = async (redisService, userId) => {
    const pointerKey = (0, exports.buildUserPointerKey)(userId);
    const existingDigest = await redisService.get(pointerKey);
    if (existingDigest) {
        await redisService.delete((0, exports.buildChallengeKey)(existingDigest));
    }
};
exports.deleteExistingChallengeForUser = deleteExistingChallengeForUser;
const setCookie = (key, token, response, configService, maxAge = mfa_constants_1.MFA_CHALLENGE_TTL_SECONDS) => {
    response.setCookie(key, token, {
        httpOnly: true,
        secure: configService.get('NODE_ENV') === 'production',
        sameSite: 'lax',
        maxAge,
        path: '/',
    });
};
exports.setCookie = setCookie;
const clearCookie = (key, response, configService) => {
    response.clearCookie(key, {
        path: '/',
        sameSite: 'lax',
        secure: configService.get('NODE_ENV') === 'production',
    });
};
exports.clearCookie = clearCookie;
//# sourceMappingURL=mfa-utils.js.map