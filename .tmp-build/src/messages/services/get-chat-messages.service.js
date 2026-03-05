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
var GetChatMessagesService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.GetChatMessagesService = void 0;
const common_1 = require("@nestjs/common");
const chat_access_service_1 = require("src/chats/services/chat-access.service");
const message_repository_1 = require("../repositories/message.repository");
const message_receipt_visibility_service_1 = require("./message-receipt-visibility.service");
const get_chat_messages_presentation_service_1 = require("./get-chat-messages-presentation.service");
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 50;
let GetChatMessagesService = GetChatMessagesService_1 = class GetChatMessagesService {
    messageRepository;
    chatAccessService;
    messageReceiptVisibilityService;
    getChatMessagesPresentationService;
    logger = new common_1.Logger(GetChatMessagesService_1.name);
    constructor(messageRepository, chatAccessService, messageReceiptVisibilityService, getChatMessagesPresentationService) {
        this.messageRepository = messageRepository;
        this.chatAccessService = chatAccessService;
        this.messageReceiptVisibilityService = messageReceiptVisibilityService;
        this.getChatMessagesPresentationService = getChatMessagesPresentationService;
    }
    async execute(params) {
        const { chatId, userId, cursor } = params;
        const requestedLimit = params.limit ?? DEFAULT_LIMIT;
        const limit = Math.min(Math.max(requestedLimit, 1), MAX_LIMIT);
        this.logger.log(`Fetching messages for chat ${chatId} user=${userId} limit=${limit} cursor=${cursor ?? 'null'}`);
        const chat = await this.chatAccessService.getChatWithParticipantsForUser(chatId, userId);
        const activeParticipants = chat.participants;
        const currentParticipant = activeParticipants.find((participant) => participant.userId === userId);
        if (!currentParticipant) {
            this.logger.warn(`Participant record not found for user ${userId} in chat ${chatId}`);
            throw new common_1.BadRequestException('NOT_CHAT_PARTICIPANT');
        }
        const recipientIds = activeParticipants
            .map((participant) => participant.userId)
            .filter((participantId) => participantId !== userId);
        const readReceiptsPolicies = await this.messageReceiptVisibilityService.getReadReceiptsPolicies([
            userId,
            ...recipientIds,
        ]);
        const senderPolicy = readReceiptsPolicies.get(userId);
        const recipientPolicies = recipientIds
            .map((recipientId) => readReceiptsPolicies.get(recipientId))
            .filter((policy) => Boolean(policy));
        const canShowAdvancedTicksForMessage = (messageCreatedAt) => {
            if (!senderPolicy || recipientPolicies.length !== recipientIds.length) {
                return false;
            }
            if (!this.messageReceiptVisibilityService.canUserShareReadReceiptsForMessage(senderPolicy, messageCreatedAt)) {
                return false;
            }
            return recipientPolicies.every((recipientPolicy) => this.messageReceiptVisibilityService.canUserShareReadReceiptsForMessage(recipientPolicy, messageCreatedAt));
        };
        const rows = await this.messageRepository.findChatMessagesPaginated(chatId, limit, cursor, currentParticipant.clearChatAt ?? undefined);
        const nextCursor = rows.length > limit ? rows.pop().id : null;
        const items = this.getChatMessagesPresentationService.toItems({
            rows,
            viewerId: userId,
            recipientIds,
            canShowAdvancedTicksForMessage,
        });
        return {
            items,
            meta: {
                limit,
                nextCursor,
            },
        };
    }
};
exports.GetChatMessagesService = GetChatMessagesService;
exports.GetChatMessagesService = GetChatMessagesService = GetChatMessagesService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [message_repository_1.MessageRepository,
        chat_access_service_1.ChatAccessService,
        message_receipt_visibility_service_1.MessageReceiptVisibilityService,
        get_chat_messages_presentation_service_1.GetChatMessagesPresentationService])
], GetChatMessagesService);
//# sourceMappingURL=get-chat-messages.service.js.map