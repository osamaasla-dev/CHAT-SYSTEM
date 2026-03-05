"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resolveGoogleStateTtlSeconds = exports.buildGoogleStateKey = void 0;
const google_1 = require("../constants/google");
const buildGoogleStateKey = (digest) => `${google_1.GOOGLE_STATE_NAMESPACE}:${digest}`;
exports.buildGoogleStateKey = buildGoogleStateKey;
const resolveGoogleStateTtlSeconds = (configService) => configService.get('GOOGLE_STATE_TOKEN_TTL_S') ??
    google_1.GOOGLE_STATE_TOKEN_TTL_S;
exports.resolveGoogleStateTtlSeconds = resolveGoogleStateTtlSeconds;
//# sourceMappingURL=google-state.util.js.map