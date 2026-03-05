"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CommonModule = void 0;
const common_1 = require("@nestjs/common");
const prisma_module_1 = require("../prisma/prisma.module");
const request_context_service_1 = require("./services/request-context.service");
const request_context_middleware_1 = require("./middleware/request-context.middleware");
const request_context_interceptor_1 = require("./interceptors/request-context.interceptor");
const rate_limit_service_1 = require("./services/rate-limit.service");
const redis_module_1 = require("../redis/redis.module");
const frontend_redirect_service_1 = require("./services/frontend-redirect.service");
let CommonModule = class CommonModule {
};
exports.CommonModule = CommonModule;
exports.CommonModule = CommonModule = __decorate([
    (0, common_1.Module)({
        imports: [prisma_module_1.PrismaModule, redis_module_1.RedisModule],
        providers: [
            request_context_service_1.RequestContextService,
            request_context_middleware_1.RequestContextMiddleware,
            request_context_interceptor_1.RequestContextInterceptor,
            rate_limit_service_1.RateLimitService,
            frontend_redirect_service_1.FrontendRedirectService,
        ],
        exports: [
            request_context_service_1.RequestContextService,
            request_context_middleware_1.RequestContextMiddleware,
            request_context_interceptor_1.RequestContextInterceptor,
            rate_limit_service_1.RateLimitService,
            frontend_redirect_service_1.FrontendRedirectService,
        ],
    })
], CommonModule);
//# sourceMappingURL=common.module.js.map