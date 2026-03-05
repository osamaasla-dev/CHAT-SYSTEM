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
var CreateMessageService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateMessageService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const blocks_service_1 = require("src/blocks/blocks.service");
const chat_access_service_1 = require("src/chats/services/chat-access.service");
const rate_limit_service_1 = require("src/common/services/rate-limit.service");
const message_receipt_repository_1 = require("../repositories/message-receipt.repository");
const message_repository_1 = require("../repositories/message.repository");
const rate_limit_constants_1 = require("../constants/rate-limit.constants");
const create_message_presentation_service_1 = require("./create-message-presentation.service");
const create_message_recipient_context_service_1 = require("./create-message-recipient-context.service");
const create_message_receipts_builder_service_1 = require("./create-message-receipts-builder.service");
const create_message_ticks_service_1 = require("./create-message-ticks.service");
const message_realtime_events_service_1 = require("./message-realtime-events.service");
let CreateMessageService = CreateMessageService_1 = class CreateMessageService {
    messageRepository;
    messageReceiptRepository;
    chatAccessService;
    blocksService;
    rateLimitService;
    createMessageRecipientContextService;
    createMessageTicksService;
    createMessageReceiptsBuilderService;
    createMessagePresentationService;
    messageRealtimeEventsService;
    logger = new common_1.Logger(CreateMessageService_1.name);
    constructor(messageRepository, messageReceiptRepository, chatAccessService, blocksService, rateLimitService, createMessageRecipientContextService, createMessageTicksService, createMessageReceiptsBuilderService, createMessagePresentationService, messageRealtimeEventsService) {
        this.messageRepository = messageRepository;
        this.messageReceiptRepository = messageReceiptRepository;
        this.chatAccessService = chatAccessService;
        this.blocksService = blocksService;
        this.rateLimitService = rateLimitService;
        this.createMessageRecipientContextService = createMessageRecipientContextService;
        this.createMessageTicksService = createMessageTicksService;
        this.createMessageReceiptsBuilderService = createMessageReceiptsBuilderService;
        this.createMessagePresentationService = createMessagePresentationService;
        this.messageRealtimeEventsService = messageRealtimeEventsService;
    }
    async execute(params) {
        const { currentUser, chatId } = params;
        const content = params.content.trim();
        if (!content) {
            throw new common_1.BadRequestException('EMPTY_MESSAGE_CONTENT');
        }
        const { keyPrefix, limit, windowSeconds } = rate_limit_constants_1.MESSAGE_RATE_LIMITS.createMessage;
        await this.rateLimitService.enforceRateLimit({
            keyPrefix,
            identifier: currentUser.id,
            limit,
            windowSeconds,
            logContext: `messages:create senderId=${currentUser.id} chatId=${chatId}`,
        });
        this.logger.log(`Creating message in chat ${chatId} by user ${currentUser.id} started`);
        const result = await this.messageRepository.withTransaction(async (tx) => {
            const chat = await this.chatAccessService.getChatWithParticipantsForUser(chatId, currentUser.id, tx);
            await this.ensureNoPrivateBlock(chat, currentUser.id, tx);
            const message = await this.messageRepository.create({
                chatId,
                senderId: currentUser.id,
                content,
                contentType: client_1.MessageContentType.TEXT,
            }, tx);
            const participantIds = chat.participants.map((participant) => participant.userId);
            const recipientIds = participantIds.filter((participantId) => participantId !== currentUser.id);
            const sentAt = message.createdAt;
            const recipientsContext = await this.createMessageRecipientContextService.build(recipientIds, chatId);
            const receiptRows = this.createMessageReceiptsBuilderService.build({
                participantIds,
                senderId: currentUser.id,
                messageId: message.id,
                sentAt,
                recipientsContext,
            });
            await this.messageReceiptRepository.createMany(receiptRows, tx);
            await this.chatAccessService.touchLastMessageAt(chatId, sentAt, tx);
            const senderTicks = await this.createMessageTicksService.computeSenderTick({
                senderId: currentUser.id,
                recipientIds,
                recipientContext: recipientsContext,
                tx,
            });
            return this.createMessagePresentationService.buildResult({
                message,
                senderId: currentUser.id,
                recipientIds,
                recipientContext: recipientsContext,
                senderTicks,
            });
        });
        this.logger.log(`Creating message in chat ${chatId} by user ${currentUser.id} success`);
        this.messageRealtimeEventsService.emitMessageCreated(result);
        return result;
    }
    async ensureNoPrivateBlock(chat, senderId, tx) {
        if (chat.type !== 'PRIVATE') {
            return;
        }
        const otherParticipant = chat.participants.find((participant) => participant.userId !== senderId);
        if (!otherParticipant) {
            throw new common_1.BadRequestException('CHAT_PARTICIPANT_MISSING');
        }
        const hasBlock = await this.blocksService.hasBlockBetweenUsers(senderId, otherParticipant.userId, tx);
        if (hasBlock) {
            throw new common_1.BadRequestException('BLOCKED');
        }
    }
};
exports.CreateMessageService = CreateMessageService;
exports.CreateMessageService = CreateMessageService = CreateMessageService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [message_repository_1.MessageRepository,
        message_receipt_repository_1.MessageReceiptRepository,
        chat_access_service_1.ChatAccessService,
        blocks_service_1.BlocksService,
        rate_limit_service_1.RateLimitService,
        create_message_recipient_context_service_1.CreateMessageRecipientContextService,
        create_message_ticks_service_1.CreateMessageTicksService,
        create_message_receipts_builder_service_1.CreateMessageReceiptsBuilderService,
        create_message_presentation_service_1.CreateMessagePresentationService,
        message_realtime_events_service_1.MessageRealtimeEventsService])
], CreateMessageService);
//# sourceMappingURL=create-message.service.js.map