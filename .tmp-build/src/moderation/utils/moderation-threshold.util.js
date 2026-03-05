"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.evaluateContentSeverity = evaluateContentSeverity;
const severity_limit_constants_1 = require("../constants/severity-limit.constants");
function evaluateContentSeverity(severity, type) {
    const limit = severity_limit_constants_1.SEVERITY_LIMITS[type];
    if (limit === undefined) {
        throw new Error(`Unknown moderation content type: ${type}`);
    }
    return severity > limit ? 'rejected' : 'accepted';
}
//# sourceMappingURL=moderation-threshold.util.js.map