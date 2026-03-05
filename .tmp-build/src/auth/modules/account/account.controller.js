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
exports.AccountController = void 0;
const common_1 = require("@nestjs/common");
const throttler_1 = require("@nestjs/throttler");
const signup_dto_1 = require("./dto/signup.dto");
const signup_service_1 = require("./services/signup.service");
const rate_limit_constants_1 = require("./constants/rate-limit.constants");
const login_dto_1 = require("./dto/login.dto");
const login_service_1 = require("./services/login.service");
let AccountController = class AccountController {
    signupService;
    loginService;
    constructor(signupService, loginService) {
        this.signupService = signupService;
        this.loginService = loginService;
    }
    async signup(dto) {
        return this.signupService.execute(dto);
    }
    async login(dto, response) {
        return this.loginService.execute({
            ...dto,
            response,
        });
    }
};
exports.AccountController = AccountController;
__decorate([
    (0, common_1.Post)('signup'),
    (0, throttler_1.Throttle)({
        default: {
            ttl: rate_limit_constants_1.ACCOUNT_RATE_LIMITS.SIGNUP.windowSeconds,
            limit: rate_limit_constants_1.ACCOUNT_RATE_LIMITS.SIGNUP.limit,
        },
    }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [signup_dto_1.SignupDto]),
    __metadata("design:returntype", Promise)
], AccountController.prototype, "signup", null);
__decorate([
    (0, common_1.Post)('login'),
    (0, throttler_1.Throttle)({
        default: {
            ttl: rate_limit_constants_1.ACCOUNT_RATE_LIMITS.LOGIN.windowSeconds,
            limit: rate_limit_constants_1.ACCOUNT_RATE_LIMITS.LOGIN.limit,
        },
    }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [login_dto_1.LoginDto, Object]),
    __metadata("design:returntype", Promise)
], AccountController.prototype, "login", null);
exports.AccountController = AccountController = __decorate([
    (0, common_1.Controller)('auth'),
    (0, throttler_1.Throttle)({ default: { ttl: 60, limit: 5 } }),
    __metadata("design:paramtypes", [signup_service_1.SignupService,
        login_service_1.LoginService])
], AccountController);
//# sourceMappingURL=account.controller.js.map