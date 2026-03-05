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
exports.ChatAccessService = void 0;
const common_1 = require("@nestjs/common");
const chat_repository_1 = require("../repositories/chat.repository");
let ChatAccessService = class ChatAccessService {
    chatRepository;
    constructor(chatRepository) {
        this.chatRepository = chatRepository;
    }
    withTransaction(operation) {
        return this.chatRepository.withTransaction(operation);
    }
    async getChatWithParticipants(chatId, tx) {
        const chat = await this.chatRepository.findByIdWithParticipants(chatId, tx);
        if (!chat) {
            throw new common_1.BadRequestException('CHAT_NOT_FOUND');
        }
        return chat;
    }
    async getChatWithParticipantsForUser(chatId, userId, tx) {
        const chat = await this.chatRepository.findByIdWithParticipantsForUser(chatId, userId, tx);
        if (!chat) {
            throw new common_1.BadRequestException('NOT_CHAT_PARTICIPANT');
        }
        return chat;
    }
    async getActiveParticipantIds(chatId, tx) {
        const chat = await this.getChatWithParticipants(chatId, tx);
        return chat.participants.map((item) => item.userId);
    }
    async touchLastMessageAt(chatId, lastMessageAt, tx) {
        await this.chatRepository.updateLastMessageAt(chatId, lastMessageAt, tx);
    }
};
exports.ChatAccessService = ChatAccessService;
exports.ChatAccessService = ChatAccessService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [chat_repository_1.ChatRepository])
], ChatAccessService);
//# sourceMappingURL=chat-access.service.js.map