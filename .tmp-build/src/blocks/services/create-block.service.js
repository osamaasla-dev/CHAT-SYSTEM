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
var CreateBlockService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateBlockService = void 0;
const common_1 = require("@nestjs/common");
const rate_limit_service_1 = require("src/common/services/rate-limit.service");
const rate_limit_constants_1 = require("../constants/rate-limit.constants");
const block_repository_1 = require("../repositories/block.repository");
let CreateBlockService = CreateBlockService_1 = class CreateBlockService {
    blockRepository;
    rateLimitService;
    logger = new common_1.Logger(CreateBlockService_1.name);
    constructor(blockRepository, rateLimitService) {
        this.blockRepository = blockRepository;
        this.rateLimitService = rateLimitService;
    }
    async execute(blockerId, blockedId) {
        if (blockerId === blockedId) {
            this.logger.warn('Invalid block operation: blockerId equals blockedId');
            throw new common_1.BadRequestException('Invalid block operation');
        }
        const { keyPrefix, limit, windowSeconds } = rate_limit_constants_1.BLOCK_RATE_LIMITS.createBlock;
        await this.rateLimitService.enforceRateLimit({
            keyPrefix,
            identifier: blockerId,
            limit,
            windowSeconds,
            logContext: `blocks:create blockerId=${blockerId} blockedId=${blockedId}`,
        });
        this.logger.log(`Attempting to create block: blocker=${blockerId}, blocked=${blockedId} started`);
        try {
            await this.blockRepository.create({
                blockerId,
                blockedId,
            });
        }
        catch (error) {
            this.logger.error(`Failed to create block: blocker=${blockerId}, blocked=${blockedId}`, error);
            throw new common_1.BadRequestException('FAILED');
        }
        this.logger.log(`Block created successfully: blocker=${blockerId}, blocked=${blockedId}`);
    }
};
exports.CreateBlockService = CreateBlockService;
exports.CreateBlockService = CreateBlockService = CreateBlockService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [block_repository_1.BlockRepository,
        rate_limit_service_1.RateLimitService])
], CreateBlockService);
//# sourceMappingURL=create-block.service.js.map