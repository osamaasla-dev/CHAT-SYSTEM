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
var DeleteAccountService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.DeleteAccountService = void 0;
const common_1 = require("@nestjs/common");
const users_service_1 = require("src/users/users.service");
const users_repository_1 = require("src/users/repositories/users.repository");
const rate_limit_service_1 = require("src/common/services/rate-limit.service");
const rate_limit_constants_1 = require("../constants/rate-limit.constants");
const logging_service_1 = require("src/logging/logging.service");
const client_1 = require("@prisma/client");
let DeleteAccountService = DeleteAccountService_1 = class DeleteAccountService {
    usersService;
    usersRepository;
    rateLimitService;
    loggingService;
    logger = new common_1.Logger(DeleteAccountService_1.name);
    constructor(usersService, usersRepository, rateLimitService, loggingService) {
        this.usersService = usersService;
        this.usersRepository = usersRepository;
        this.rateLimitService = rateLimitService;
        this.loggingService = loggingService;
    }
    async execute(userId) {
        const { keyPrefix, limit, windowSeconds } = rate_limit_constants_1.ACCOUNT_RATE_LIMITS.deleteAccount;
        await this.rateLimitService.enforceRateLimit({
            keyPrefix,
            identifier: userId,
            limit,
            windowSeconds,
            logContext: `account:delete userId=${userId}`,
        });
        this.logger.log(`Deleting account for user ${userId} started`);
        const user = await this.usersService.ensureUserExists(userId);
        if (user.deletedAt) {
            this.logger.warn(`User ${userId} already scheduled for deletion`);
            throw new common_1.BadRequestException('SCHEDULED_FOR_DELETION');
        }
        const deletionDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
        await this.usersRepository.update({ id: userId }, {
            status: client_1.UserStatus.INACTIVE,
            deletedAt: deletionDate,
        });
        this.logger.log(`Account for user ${userId} marked for deletion on ${deletionDate.toISOString()}`);
        await this.loggingService.logEvent({
            type: 'ACCOUNT_DELETE_SCHEDULED',
            userId,
            level: client_1.LogLevel.WARN,
            context: {
                scheduledDeletionAt: deletionDate.toISOString(),
            },
        });
    }
};
exports.DeleteAccountService = DeleteAccountService;
exports.DeleteAccountService = DeleteAccountService = DeleteAccountService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [users_service_1.UsersService,
        users_repository_1.UsersRepository,
        rate_limit_service_1.RateLimitService,
        logging_service_1.LoggingService])
], DeleteAccountService);
//# sourceMappingURL=delete-account.service.js.map