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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MfaController = void 0;
const common_1 = require("@nestjs/common");
const throttler_1 = require("@nestjs/throttler");
const mfa_code_dto_1 = require("./dto/mfa.code.dto");
const create_mfa_challenge_service_1 = require("./services/create-mfa-challenge.service");
const verify_mfa_challenge_service_1 = require("./services/verify-mfa-challenge.service");
const rate_limit_constants_1 = require("./constants/rate-limit.constants");
let MfaController = class MfaController {
    createMfaChallengeService;
    verifyMfaChallengeService;
    constructor(createMfaChallengeService, verifyMfaChallengeService) {
        this.createMfaChallengeService = createMfaChallengeService;
        this.verifyMfaChallengeService = verifyMfaChallengeService;
    }
    async createMfaChallenge(request, response) {
        return this.createMfaChallengeService.execute(request, response);
    }
    async verifyMfaChallenge(request, response, dto) {
        return this.verifyMfaChallengeService.execute(dto.code, request, response);
    }
};
exports.MfaController = MfaController;
__decorate([
    (0, common_1.Post)('mfa/challenge'),
    (0, throttler_1.Throttle)({
        default: {
            ttl: rate_limit_constants_1.MFA_RATE_LIMITS.MFA_RESEND.windowSeconds,
            limit: rate_limit_constants_1.MFA_RATE_LIMITS.MFA_RESEND.limit,
        },
    }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], MfaController.prototype, "createMfaChallenge", null);
__decorate([
    (0, common_1.Post)('mfa/verify'),
    (0, throttler_1.Throttle)({
        default: {
            ttl: rate_limit_constants_1.MFA_RATE_LIMITS.MFA_VERIFY.windowSeconds,
            limit: rate_limit_constants_1.MFA_RATE_LIMITS.MFA_VERIFY.limit,
        },
    }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, mfa_code_dto_1.MfaCodeDto]),
    __metadata("design:returntype", Promise)
], MfaController.prototype, "verifyMfaChallenge", null);
exports.MfaController = MfaController = __decorate([
    (0, common_1.Controller)('auth'),
    (0, throttler_1.Throttle)({ default: { ttl: 60, limit: 5 } }),
    __metadata("design:paramtypes", [create_mfa_challenge_service_1.CreateMfaChallengeService,
        verify_mfa_challenge_service_1.VerifyMfaChallengeService])
], MfaController);
//# sourceMappingURL=mfa.controller.js.map