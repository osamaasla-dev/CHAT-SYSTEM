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
var SyncDeliveredMessagesService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SyncDeliveredMessagesService = void 0;
const common_1 = require("@nestjs/common");
const message_receipt_repository_1 = require("../repositories/message-receipt.repository");
const message_repository_1 = require("../repositories/message.repository");
const message_receipt_realtime_update_service_1 = require("./message-receipt-realtime-update.service");
const sync_delivered_grouping_service_1 = require("./sync-delivered-grouping.service");
let SyncDeliveredMessagesService = SyncDeliveredMessagesService_1 = class SyncDeliveredMessagesService {
    messageRepository;
    messageReceiptRepository;
    syncDeliveredGroupingService;
    messageReceiptRealtimeUpdateService;
    logger = new common_1.Logger(SyncDeliveredMessagesService_1.name);
    constructor(messageRepository, messageReceiptRepository, syncDeliveredGroupingService, messageReceiptRealtimeUpdateService) {
        this.messageRepository = messageRepository;
        this.messageReceiptRepository = messageReceiptRepository;
        this.syncDeliveredGroupingService = syncDeliveredGroupingService;
        this.messageReceiptRealtimeUpdateService = messageReceiptRealtimeUpdateService;
    }
    async execute(userId) {
        this.logger.log(`Sync delivered messages for user ${userId} started`);
        const deliveredAt = new Date();
        const txResult = await this.messageRepository.withTransaction(async (tx) => {
            const pendingDeliveries = await this.messageReceiptRepository.findPendingDeliveriesForUser(userId, tx);
            if (pendingDeliveries.length === 0) {
                return {
                    updatedCount: 0,
                    messageIds: [],
                    senderGroups: new Map(),
                };
            }
            const updateResult = await this.messageReceiptRepository.markMessagesDeliveredForUser(userId, deliveredAt, tx);
            const senderGroups = this.syncDeliveredGroupingService.buildSenderGroups(pendingDeliveries);
            return {
                updatedCount: updateResult.count,
                messageIds: pendingDeliveries.map((row) => row.messageId),
                senderGroups,
            };
        });
        if (txResult.updatedCount === 0) {
            this.logger.log(`Sync delivered messages for user ${userId} success with no updates`);
            return {
                updatedCount: 0,
                messageIds: [],
                realtimeUpdates: [],
            };
        }
        const realtimeUpdates = this.messageReceiptRealtimeUpdateService.buildDeliveredUpdates({
            senderGroups: txResult.senderGroups,
        });
        this.logger.log(`Sync delivered messages for user ${userId} success updated=${txResult.updatedCount}`);
        return {
            updatedCount: txResult.updatedCount,
            messageIds: txResult.messageIds,
            realtimeUpdates,
        };
    }
};
exports.SyncDeliveredMessagesService = SyncDeliveredMessagesService;
exports.SyncDeliveredMessagesService = SyncDeliveredMessagesService = SyncDeliveredMessagesService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [message_repository_1.MessageRepository,
        message_receipt_repository_1.MessageReceiptRepository,
        sync_delivered_grouping_service_1.SyncDeliveredGroupingService,
        message_receipt_realtime_update_service_1.MessageReceiptRealtimeUpdateService])
], SyncDeliveredMessagesService);
//# sourceMappingURL=sync-delivered-messages.service.js.map