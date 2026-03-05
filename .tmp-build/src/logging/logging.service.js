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
var LoggingService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.LoggingService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const client_1 = require("@prisma/client");
const request_context_service_1 = require("../common/services/request-context.service");
let LoggingService = LoggingService_1 = class LoggingService {
    prisma;
    requestContext;
    logger = new common_1.Logger(LoggingService_1.name);
    constructor(prisma, requestContext) {
        this.prisma = prisma;
        this.requestContext = requestContext;
    }
    async logEvent(options) {
        const contextSnapshot = this.requestContext.snapshot();
        const resolvedLevel = options.level ?? client_1.LogLevel.INFO;
        const resolvedUserId = options.userId ?? contextSnapshot.userId ?? null;
        const resolvedRequestId = options.requestId ?? contextSnapshot.requestId;
        const resolvedIp = options.ip ?? contextSnapshot.ip;
        const resolvedUserAgent = options.userAgent ?? contextSnapshot.userAgent;
        const resolvedMethod = options.method ?? contextSnapshot.method;
        const resolvedPath = options.path ?? contextSnapshot.path;
        const resolvedStatusCode = options.statusCode ?? contextSnapshot.statusCode;
        const resolvedDuration = options.durationMs ?? contextSnapshot.durationMs;
        const normalizedContext = options.context ??
            contextSnapshot.context ??
            (resolvedUserAgent
                ? { userAgent: resolvedUserAgent }
                : undefined);
        const userLabel = resolvedUserId ?? 'unknown';
        const logMessage = `[${options.type}] user=${userLabel} ip=${resolvedIp ?? 'unknown'} method=${resolvedMethod ?? 'N/A'} path=${resolvedPath ?? 'N/A'}`;
        switch (resolvedLevel) {
            case client_1.LogLevel.WARN:
                this.logger.warn(logMessage, resolvedUserAgent);
                break;
            case client_1.LogLevel.ERROR:
            case client_1.LogLevel.AUDIT:
                this.logger.error(logMessage, '', resolvedUserAgent);
                break;
            default:
                this.logger.log(logMessage, resolvedUserAgent);
        }
        await this.prisma.log.create({
            data: {
                level: resolvedLevel,
                message: options.type,
                userId: resolvedUserId,
                context: normalizedContext,
                requestId: resolvedRequestId,
                ip: resolvedIp,
                method: resolvedMethod,
                path: resolvedPath,
                statusCode: resolvedStatusCode,
                durationMs: resolvedDuration,
            },
        });
    }
};
exports.LoggingService = LoggingService;
exports.LoggingService = LoggingService = LoggingService_1 = __decorate([
    (0, common_1.Injectable)({ scope: common_1.Scope.REQUEST }),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        request_context_service_1.RequestContextService])
], LoggingService);
//# sourceMappingURL=logging.service.js.map