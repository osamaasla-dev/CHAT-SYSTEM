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
var DeleteBlockService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.DeleteBlockService = void 0;
const common_1 = require("@nestjs/common");
const rate_limit_service_1 = require("src/common/services/rate-limit.service");
const rate_limit_constants_1 = require("../constants/rate-limit.constants");
const block_repository_1 = require("../repositories/block.repository");
let DeleteBlockService = DeleteBlockService_1 = class DeleteBlockService {
    blockRepository;
    rateLimitService;
    logger = new common_1.Logger(DeleteBlockService_1.name);
    constructor(blockRepository, rateLimitService) {
        this.blockRepository = blockRepository;
        this.rateLimitService = rateLimitService;
    }
    async execute(blockerId, blockedId) {
        if (blockerId === blockedId) {
            this.logger.warn('Invalid block operation: blockerId equals blockedId');
            throw new common_1.BadRequestException('Invalid block operation');
        }
        const { keyPrefix, limit, windowSeconds } = rate_limit_constants_1.BLOCK_RATE_LIMITS.deleteBlock;
        await this.rateLimitService.enforceRateLimit({
            keyPrefix,
            identifier: blockerId,
            limit,
            windowSeconds,
            logContext: `blocks:delete blockerId=${blockerId} blockedId=${blockedId}`,
        });
        this.logger.log(`Attempting to delete block: blocker=${blockerId}, blocked=${blockedId} started`);
        try {
            await this.blockRepository.delete({
                blockerId_blockedId: { blockerId, blockedId },
            });
        }
        catch (error) {
            this.logger.error(`Failed to delete block: blocker=${blockerId}, blocked=${blockedId}`, error);
            throw new common_1.BadRequestException('FAILED');
        }
        this.logger.log(`Block deleted successfully: blocker=${blockerId}, blocked=${blockedId}`);
    }
};
exports.DeleteBlockService = DeleteBlockService;
exports.DeleteBlockService = DeleteBlockService = DeleteBlockService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [block_repository_1.BlockRepository,
        rate_limit_service_1.RateLimitService])
], DeleteBlockService);
//# sourceMappingURL=delete-block.service.js.map