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
var GetPrivateChatService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.GetPrivateChatService = void 0;
const common_1 = require("@nestjs/common");
const users_service_1 = require("src/users/users.service");
const chat_repository_1 = require("../repositories/chat.repository");
const chat_participant_repository_1 = require("../repositories/chat-participant.repository");
const private_chat_response_mapper_1 = require("./private-chat-response.mapper");
let GetPrivateChatService = GetPrivateChatService_1 = class GetPrivateChatService {
    chatRepository;
    usersService;
    chatParticipantRepository;
    privateChatResponseMapper;
    constructor(chatRepository, usersService, chatParticipantRepository, privateChatResponseMapper) {
        this.chatRepository = chatRepository;
        this.usersService = usersService;
        this.chatParticipantRepository = chatParticipantRepository;
        this.privateChatResponseMapper = privateChatResponseMapper;
    }
    logger = new common_1.Logger(GetPrivateChatService_1.name);
    async ensurePrivateChat(currentUserId, otherUserId) {
        this.logger.log(`fetching private chat ${currentUserId} - ${otherUserId} start `);
        if (!currentUserId || !otherUserId) {
            this.logger.warn(`ensurePrivateChat called with invalid ids: currentUserId=${currentUserId}, otherUserId=${otherUserId}`);
            throw new common_1.BadRequestException('INVALID_USER_IDS');
        }
        if (currentUserId === otherUserId) {
            this.logger.warn(`Attempt to open private chat with self: userId=${currentUserId}`);
            throw new common_1.BadRequestException('CANNOT_CHAT_WITH_SELF');
        }
        const [first, second] = [currentUserId, otherUserId].sort();
        const privateKey = `${first}_${second}`;
        const chat = await this.chatRepository.withTransaction(async (tx) => {
            await this.usersService.ensureUserExists(otherUserId, tx);
            const existing = await this.chatRepository.findPrivateChatByKey(privateKey, currentUserId, tx);
            if (existing) {
                const myParticipant = existing.participants.find((p) => p.userId === currentUserId);
                if (myParticipant?.deletedAt) {
                    await this.chatParticipantRepository.update({
                        chatId_userId: {
                            chatId: existing.id,
                            userId: currentUserId,
                        },
                    }, { deletedAt: null }, tx);
                }
                return existing;
            }
            return this.chatRepository.createPrivateChat(privateKey, currentUserId, otherUserId, tx);
        });
        this.logger.log(`fetching private chat ${currentUserId} - ${otherUserId} success `);
        return this.privateChatResponseMapper.toPrivateChatResponse(chat, currentUserId);
    }
};
exports.GetPrivateChatService = GetPrivateChatService;
exports.GetPrivateChatService = GetPrivateChatService = GetPrivateChatService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [chat_repository_1.ChatRepository,
        users_service_1.UsersService,
        chat_participant_repository_1.ChatParticipantRepository,
        private_chat_response_mapper_1.PrivateChatResponseMapper])
], GetPrivateChatService);
//# sourceMappingURL=get-private-chat.service.js.map