"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GOOGLE_PROMPT = exports.GOOGLE_STATE_NAMESPACE = exports.GOOGLE_STATE_TOKEN_TTL_S = exports.GOOGLE_DEFAULT_SCOPES = exports.GOOGLE_USERINFO_ENDPOINT = exports.GOOGLE_TOKEN_ENDPOINT = exports.GOOGLE_OAUTH_URL = void 0;
exports.GOOGLE_OAUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
exports.GOOGLE_TOKEN_ENDPOINT = 'https://oauth2.googleapis.com/token';
exports.GOOGLE_USERINFO_ENDPOINT = 'https://www.googleapis.com/oauth2/v3/userinfo';
exports.GOOGLE_DEFAULT_SCOPES = ['openid', 'profile', 'email'];
exports.GOOGLE_STATE_TOKEN_TTL_S = 5 * 60;
exports.GOOGLE_STATE_NAMESPACE = 'social:google:state';
exports.GOOGLE_PROMPT = 'consent';
//# sourceMappingURL=google.js.map