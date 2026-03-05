"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.normalizeNameForUsername = normalizeNameForUsername;
function normalizeNameForUsername(name) {
    const normalized = name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '')
        .slice(0, 20);
    return normalized || `user${Date.now().toString().slice(-4)}`;
}
//# sourceMappingURL=username.js.map