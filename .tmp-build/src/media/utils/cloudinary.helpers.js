"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.initializeCloudinary = initializeCloudinary;
exports.toError = toError;
exports.isDestroyResponse = isDestroyResponse;
exports.ensureDestroyResponse = ensureDestroyResponse;
exports.getDestroyResultStatus = getDestroyResultStatus;
const common_1 = require("@nestjs/common");
const cloudinary_1 = require("cloudinary");
const logger = new common_1.Logger('CloudinaryHelpers');
function initializeCloudinary(configService) {
    const cloudName = configService.get('CLOUDINARY_CLOUD_NAME');
    const apiKey = configService.get('CLOUDINARY_API_KEY');
    const apiSecret = configService.get('CLOUDINARY_API_SECRET');
    if (!cloudName || !apiKey || !apiSecret) {
        logger.error('Cloudinary credentials are not fully configured');
        throw new Error('Cloudinary credentials are missing');
    }
    cloudinary_1.v2.config({
        cloud_name: cloudName,
        api_key: apiKey,
        api_secret: apiSecret,
    });
}
function toError(value, fallbackMessage) {
    if (value instanceof Error) {
        return value;
    }
    if (typeof value === 'string' && value.trim().length > 0) {
        return new Error(value);
    }
    if (value && typeof value === 'object') {
        try {
            return new Error(JSON.stringify(value));
        }
        catch {
            return new Error(fallbackMessage);
        }
    }
    return new Error(fallbackMessage);
}
function isDestroyResponse(value) {
    return (typeof value === 'object' &&
        value !== null &&
        'result' in value &&
        typeof value.result === 'string');
}
function ensureDestroyResponse(value) {
    if (!isDestroyResponse(value)) {
        throw new Error('Unexpected Cloudinary response when deleting image');
    }
    return value;
}
function getDestroyResultStatus(response) {
    const status = response.result;
    return typeof status === 'string' ? status : 'unknown';
}
//# sourceMappingURL=cloudinary.helpers.js.map