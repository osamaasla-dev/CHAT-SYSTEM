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
Object.defineProperty(exports, "__esModule", { value: true });
exports.MarkMessagesSeenValidationService = void 0;
const common_1 = require("@nestjs/common");
const blocks_service_1 = require("src/blocks/blocks.service");
const chat_access_service_1 = require("src/chats/services/chat-access.service");
let MarkMessagesSeenValidationService = class MarkMessagesSeenValidationService {
    chatAccessService;
    blocksService;
    constructor(chatAccessService, blocksService) {
        this.chatAccessService = chatAccessService;
        this.blocksService = blocksService;
    }
    async ensureCanMarkSeen(chatId, userId, tx) {
        const chat = await this.chatAccessService.getChatWithParticipantsForUser(chatId, userId, tx);
        if (chat.type !== 'PRIVATE') {
            return;
        }
        const otherParticipant = chat.participants.find((participant) => participant.userId !== userId);
        if (!otherParticipant) {
            throw new common_1.BadRequestException('CHAT_PARTICIPANT_MISSING');
        }
        const hasBlock = await this.blocksService.hasBlockBetweenUsers(userId, otherParticipant.userId, tx);
        if (hasBlock) {
            throw new common_1.BadRequestException('BLOCKED');
        }
    }
};
exports.MarkMessagesSeenValidationService = MarkMessagesSeenValidationService;
exports.MarkMessagesSeenValidationService = MarkMessagesSeenValidationService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [chat_access_service_1.ChatAccessService,
        blocks_service_1.BlocksService])
], MarkMessagesSeenValidationService);
//# sourceMappingURL=mark-messages-seen-validation.service.js.map