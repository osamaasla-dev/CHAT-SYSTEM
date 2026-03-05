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
var MarkMessagesSeenService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.MarkMessagesSeenService = void 0;
const common_1 = require("@nestjs/common");
const chat_access_service_1 = require("src/chats/services/chat-access.service");
const message_receipt_repository_1 = require("../repositories/message-receipt.repository");
const message_repository_1 = require("../repositories/message.repository");
const message_receipt_realtime_update_service_1 = require("./message-receipt-realtime-update.service");
const mark_messages_seen_grouping_service_1 = require("./mark-messages-seen-grouping.service");
const mark_messages_seen_validation_service_1 = require("./mark-messages-seen-validation.service");
let MarkMessagesSeenService = MarkMessagesSeenService_1 = class MarkMessagesSeenService {
    chatAccessService;
    messageRepository;
    messageReceiptRepository;
    markMessagesSeenValidationService;
    markMessagesSeenGroupingService;
    messageReceiptRealtimeUpdateService;
    logger = new common_1.Logger(MarkMessagesSeenService_1.name);
    constructor(chatAccessService, messageRepository, messageReceiptRepository, markMessagesSeenValidationService, markMessagesSeenGroupingService, messageReceiptRealtimeUpdateService) {
        this.chatAccessService = chatAccessService;
        this.messageRepository = messageRepository;
        this.messageReceiptRepository = messageReceiptRepository;
        this.markMessagesSeenValidationService = markMessagesSeenValidationService;
        this.markMessagesSeenGroupingService = markMessagesSeenGroupingService;
        this.messageReceiptRealtimeUpdateService = messageReceiptRealtimeUpdateService;
    }
    async execute(params) {
        const { chatId, userId } = params;
        this.logger.log(`Marking messages as seen in chat ${chatId} for user ${userId} started`);
        const now = new Date();
        const txResult = await this.chatAccessService.withTransaction(async (tx) => {
            await this.markMessagesSeenValidationService.ensureCanMarkSeen(chatId, userId, tx);
            const pendingReceipts = await this.messageReceiptRepository.findPendingMessageIdsToMarkSeen(chatId, userId, tx);
            if (pendingReceipts.length === 0) {
                return {
                    updatedCount: 0,
                    messageIds: [],
                    senderGroups: new Map(),
                };
            }
            const messageIds = pendingReceipts.map((item) => item.messageId);
            const messageSummaries = await this.messageRepository.findSummariesByIds(messageIds, tx);
            const senderGroups = this.markMessagesSeenGroupingService.buildSenderGroups(messageSummaries, userId);
            const updateResult = await this.messageReceiptRepository.markMessagesSeenInChatForUser(chatId, userId, now, tx);
            return {
                updatedCount: updateResult.count,
                messageIds,
                senderGroups,
            };
        });
        const realtimeUpdates = await this.messageReceiptRealtimeUpdateService.buildSeenUpdates({
            senderGroups: txResult.senderGroups,
            chatId,
            recipientId: userId,
        });
        this.logger.log(`Marking messages as seen in chat ${chatId} for user ${userId} success`);
        return {
            updatedCount: txResult.updatedCount,
            messageIds: txResult.messageIds,
            realtimeUpdates,
        };
    }
};
exports.MarkMessagesSeenService = MarkMessagesSeenService;
exports.MarkMessagesSeenService = MarkMessagesSeenService = MarkMessagesSeenService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [chat_access_service_1.ChatAccessService,
        message_repository_1.MessageRepository,
        message_receipt_repository_1.MessageReceiptRepository,
        mark_messages_seen_validation_service_1.MarkMessagesSeenValidationService,
        mark_messages_seen_grouping_service_1.MarkMessagesSeenGroupingService,
        message_receipt_realtime_update_service_1.MessageReceiptRealtimeUpdateService])
], MarkMessagesSeenService);
//# sourceMappingURL=mark-messages-seen.service.js.map