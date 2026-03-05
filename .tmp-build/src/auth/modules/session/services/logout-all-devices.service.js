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
var LogoutAllDevicesService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.LogoutAllDevicesService = void 0;
const common_1 = require("@nestjs/common");
const request_context_service_1 = require("src/common/services/request-context.service");
const session_logging_service_1 = require("./session-logging.service");
const common_2 = require("@nestjs/common");
const session_revocation_service_1 = require("src/sessions/services/session-revocation.service");
const session_security_service_1 = require("src/sessions/services/session-security.service");
let LogoutAllDevicesService = LogoutAllDevicesService_1 = class LogoutAllDevicesService {
    requestContextService;
    sessionRevocationService;
    sessionSecurityService;
    sessionLoggingService;
    logger = new common_2.Logger(LogoutAllDevicesService_1.name);
    constructor(requestContextService, sessionRevocationService, sessionSecurityService, sessionLoggingService) {
        this.requestContextService = requestContextService;
        this.sessionRevocationService = sessionRevocationService;
        this.sessionSecurityService = sessionSecurityService;
        this.sessionLoggingService = sessionLoggingService;
    }
    async execute(request) {
        try {
            this.logger.log('Logout all devices started');
            const refreshToken = request.cookies?.refresh_token;
            if (!refreshToken) {
                this.logger.warn('No refresh token provided');
                throw new common_1.UnauthorizedException();
            }
            const sessionContext = this.requestContextService.snapshot();
            const { payload } = await this.sessionSecurityService.validateRefreshToken(refreshToken, sessionContext);
            await this.sessionRevocationService.revokeAllSessionsForUser(payload.sub);
            this.sessionLoggingService.logoutAllDevices(payload.sub);
        }
        catch (error) {
            this.sessionLoggingService.logoutAllDevicesFailed(error.message);
            throw new common_1.UnauthorizedException();
        }
    }
};
exports.LogoutAllDevicesService = LogoutAllDevicesService;
exports.LogoutAllDevicesService = LogoutAllDevicesService = LogoutAllDevicesService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [request_context_service_1.RequestContextService,
        session_revocation_service_1.SessionRevocationService,
        session_security_service_1.SessionSecurityService,
        session_logging_service_1.SessionLoggingService])
], LogoutAllDevicesService);
//# sourceMappingURL=logout-all-devices.service.js.map