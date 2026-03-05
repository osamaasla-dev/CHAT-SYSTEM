"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RequestContextMiddleware = void 0;
const common_1 = require("@nestjs/common");
const crypto_1 = require("crypto");
const request_context_service_1 = require("../services/request-context.service");
let RequestContextMiddleware = class RequestContextMiddleware {
    requestContext;
    constructor(requestContext) {
        this.requestContext = requestContext;
    }
    use(req, res, next) {
        const requestId = req.headers['x-request-id'] ?? (0, crypto_1.randomUUID)();
        const startTime = Date.now();
        const ip = req.ip;
        const userAgent = req.headers['user-agent'];
        req.requestId = requestId;
        req.startTime = startTime;
        this.requestContext.merge({
            requestId,
            ip,
            userAgent,
            method: req.method,
            path: req.url,
            requestStartedAt: startTime,
        });
        const finishEmitter = 'raw' in res && res.raw && typeof res.raw.on === 'function'
            ? res.raw
            : typeof res.on === 'function'
                ? res
                : undefined;
        finishEmitter?.on('finish', () => {
            this.requestContext.merge({
                statusCode: res.statusCode,
                durationMs: Date.now() - startTime,
            });
        });
        next();
    }
};
exports.RequestContextMiddleware = RequestContextMiddleware;
exports.RequestContextMiddleware = RequestContextMiddleware = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [request_context_service_1.RequestContextService])
], RequestContextMiddleware);
//# sourceMappingURL=request-context.middleware.js.map