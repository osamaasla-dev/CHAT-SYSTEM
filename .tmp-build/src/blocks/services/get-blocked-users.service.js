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
var GetBlockedUsersService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.GetBlockedUsersService = void 0;
const common_1 = require("@nestjs/common");
const block_repository_1 = require("../repositories/block.repository");
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 50;
let GetBlockedUsersService = GetBlockedUsersService_1 = class GetBlockedUsersService {
    blockRepository;
    logger = new common_1.Logger(GetBlockedUsersService_1.name);
    constructor(blockRepository) {
        this.blockRepository = blockRepository;
    }
    async execute(params) {
        const { userId, cursor } = params;
        const requestedLimit = params.limit ?? DEFAULT_LIMIT;
        const limit = Math.min(Math.max(requestedLimit, 1), MAX_LIMIT);
        this.logger.log(`Fetching blocked users for user ${userId} limit=${limit} cursor=${cursor ?? 'null'}`);
        const rows = await this.blockRepository.findBlockedUsersPaginated(userId, limit, cursor);
        const nextCursor = rows.length > limit ? rows.pop().id : null;
        const items = rows.map((row) => ({
            blockId: row.id,
            blockedUserId: row.blockedId,
            name: row.blocked.name,
            username: row.blocked.username,
            avatarUrl: null,
            status: row.blocked.status,
            blockedAt: row.createdAt,
        }));
        this.logger.log('Fetching blocked users success');
        return {
            items,
            meta: {
                limit,
                nextCursor,
            },
        };
    }
};
exports.GetBlockedUsersService = GetBlockedUsersService;
exports.GetBlockedUsersService = GetBlockedUsersService = GetBlockedUsersService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [block_repository_1.BlockRepository])
], GetBlockedUsersService);
//# sourceMappingURL=get-blocked-users.service.js.map