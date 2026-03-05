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
var GetBlockedUsersCountService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.GetBlockedUsersCountService = void 0;
const common_1 = require("@nestjs/common");
const block_repository_1 = require("../repositories/block.repository");
let GetBlockedUsersCountService = GetBlockedUsersCountService_1 = class GetBlockedUsersCountService {
    blockRepository;
    logger = new common_1.Logger(GetBlockedUsersCountService_1.name);
    constructor(blockRepository) {
        this.blockRepository = blockRepository;
    }
    async execute(userId) {
        this.logger.log(`Fetching blocked users count for user ${userId} started`);
        const count = await this.blockRepository.countBlockedUsers(userId);
        this.logger.log(`Fetching blocked users count for user ${userId} successed`);
        return { count };
    }
};
exports.GetBlockedUsersCountService = GetBlockedUsersCountService;
exports.GetBlockedUsersCountService = GetBlockedUsersCountService = GetBlockedUsersCountService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [block_repository_1.BlockRepository])
], GetBlockedUsersCountService);
//# sourceMappingURL=get-blocked-users-count.service.js.map