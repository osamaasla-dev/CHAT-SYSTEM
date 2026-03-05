"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SessionsModule = void 0;
const common_1 = require("@nestjs/common");
const session_repository_1 = require("./repositories/session.repository");
const prisma_module_1 = require("src/prisma/prisma.module");
const common_module_1 = require("src/common/common.module");
const logging_module_1 = require("src/logging/logging.module");
const token_module_1 = require("src/auth/modules/token/token.module");
const session_lifecycle_service_1 = require("./services/session-lifecycle.service");
const session_revocation_service_1 = require("./services/session-revocation.service");
const session_security_service_1 = require("./services/session-security.service");
const session_query_service_1 = require("./services/session-query.service");
const session_logging_service_1 = require("./services/session-logging.service");
let SessionsModule = class SessionsModule {
};
exports.SessionsModule = SessionsModule;
exports.SessionsModule = SessionsModule = __decorate([
    (0, common_1.Module)({
        imports: [prisma_module_1.PrismaModule, common_module_1.CommonModule, logging_module_1.LoggingModule, token_module_1.TokenModule],
        providers: [
            session_repository_1.SessionRepository,
            session_lifecycle_service_1.SessionLifecycleService,
            session_revocation_service_1.SessionRevocationService,
            session_security_service_1.SessionSecurityService,
            session_query_service_1.SessionQueryService,
            session_logging_service_1.SessionLoggingService,
        ],
        exports: [
            session_lifecycle_service_1.SessionLifecycleService,
            session_revocation_service_1.SessionRevocationService,
            session_security_service_1.SessionSecurityService,
            session_query_service_1.SessionQueryService,
        ],
    })
], SessionsModule);
//# sourceMappingURL=sessions.module.js.map