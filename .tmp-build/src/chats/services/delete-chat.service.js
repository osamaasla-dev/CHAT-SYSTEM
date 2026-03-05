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
var DeleteChatService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.DeleteChatService = void 0;
const common_1 = require("@nestjs/common");
const chat_participant_repository_1 = require("../repositories/chat-participant.repository");
const rate_limit_service_1 = require("src/common/services/rate-limit.service");
const rate_limit_constants_1 = require("../constants/rate-limit.constants");
let DeleteChatService = DeleteChatService_1 = class DeleteChatService {
    chatParticipantRepository;
    rateLimitService;
    logger = new common_1.Logger(DeleteChatService_1.name);
    constructor(chatParticipantRepository, rateLimitService) {
        this.chatParticipantRepository = chatParticipantRepository;
        this.rateLimitService = rateLimitService;
    }
    async execute(userId, chatId) {
        this.logger.log(`Deleting chat ${chatId} for user ${userId} started`);
        const { keyPrefix, limit, windowSeconds } = rate_limit_constants_1.CHAT_RATE_LIMITS.deleteChat;
        await this.rateLimitService.enforceRateLimit({
            keyPrefix,
            identifier: userId,
            limit,
            windowSeconds,
            logContext: `chats:delete userId=${userId} chatId=${chatId}`,
        });
        try {
            const participant = await this.chatParticipantRepository.update({
                chatId_userId: {
                    chatId,
                    userId,
                },
            }, {
                deletedAt: new Date(),
            });
            if (!participant) {
                this.logger.warn(`DeleteChatService: participant not found for chat ${chatId} and user ${userId}`);
                throw new common_1.BadRequestException('CHAT_NOT_FOUND');
            }
            this.logger.log(`Deleting chat ${chatId} for user ${userId} success`);
        }
        catch (error) {
            this.logger.error(`Failed to soft delete chat ${chatId} for user ${userId}`, error);
            throw new common_1.BadRequestException('FAILED');
        }
    }
};
exports.DeleteChatService = DeleteChatService;
exports.DeleteChatService = DeleteChatService = DeleteChatService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [chat_participant_repository_1.ChatParticipantRepository,
        rate_limit_service_1.RateLimitService])
], DeleteChatService);
//# sourceMappingURL=delete-chat.service.js.map