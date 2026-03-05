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
var UpdateChatNotificationsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateChatNotificationsService = void 0;
const common_1 = require("@nestjs/common");
const chat_participant_repository_1 = require("../repositories/chat-participant.repository");
const rate_limit_service_1 = require("src/common/services/rate-limit.service");
const rate_limit_constants_1 = require("../constants/rate-limit.constants");
let UpdateChatNotificationsService = UpdateChatNotificationsService_1 = class UpdateChatNotificationsService {
    chatParticipantRepository;
    rateLimitService;
    logger = new common_1.Logger(UpdateChatNotificationsService_1.name);
    constructor(chatParticipantRepository, rateLimitService) {
        this.chatParticipantRepository = chatParticipantRepository;
        this.rateLimitService = rateLimitService;
    }
    async execute(userId, chatId, mute, muteUntilIso, muteForever = false) {
        let normalizedMuteUntil = null;
        if (!mute) {
            normalizedMuteUntil = null;
        }
        else if (!muteForever && muteUntilIso !== null) {
            const parsed = new Date(muteUntilIso);
            if (Number.isNaN(parsed.getTime())) {
                this.logger.warn(`MuteChatNotificationsService: invalid muteUntil format for user ${userId} and chat ${chatId}: ${muteUntilIso}`);
                throw new common_1.BadRequestException('INVALID_MUTE_UNTIL');
            }
            const now = new Date();
            if (parsed <= now) {
                this.logger.warn(`MuteChatNotificationsService: muteUntil is in the past for user ${userId} and chat ${chatId}: ${muteUntilIso}`);
                throw new common_1.BadRequestException('MUTE_UNTIL_IN_PAST');
            }
            normalizedMuteUntil = parsed;
        }
        const notificationsMuted = mute
            ? muteForever || normalizedMuteUntil !== null
            : false;
        this.logger.log(`${mute ? 'Muting' : 'Unmuting'} chat notifications for chat ${chatId} and user ${userId} started (muteUntil=${normalizedMuteUntil?.toISOString() ?? 'null'}, muteForever=${muteForever})`);
        const { keyPrefix, limit, windowSeconds } = rate_limit_constants_1.CHAT_RATE_LIMITS.muteChat;
        await this.rateLimitService.enforceRateLimit({
            keyPrefix,
            identifier: userId,
            limit,
            windowSeconds,
            logContext: `chats:mute userId=${userId} chatId=${chatId}`,
        });
        try {
            const participant = await this.chatParticipantRepository.update({
                chatId_userId: {
                    chatId,
                    userId,
                },
            }, {
                notificationsMuted,
                muteUntil: normalizedMuteUntil,
            });
            if (!participant) {
                this.logger.warn(`UpdateMuteChatNotificationsService: participant not found for chat ${chatId} and user ${userId}`);
                throw new common_1.BadRequestException('CHAT_NOT_FOUND');
            }
            this.logger.log(`${mute ? 'Muting' : 'Unmuting'} chat notifications for chat ${chatId} and user ${userId} success`);
        }
        catch (error) {
            this.logger.error(`Failed to update mute state for chat ${chatId} and user ${userId}`, error);
            throw new common_1.BadRequestException('FAILED');
        }
    }
};
exports.UpdateChatNotificationsService = UpdateChatNotificationsService;
exports.UpdateChatNotificationsService = UpdateChatNotificationsService = UpdateChatNotificationsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [chat_participant_repository_1.ChatParticipantRepository,
        rate_limit_service_1.RateLimitService])
], UpdateChatNotificationsService);
//# sourceMappingURL=update-chat-notifications.service.js.map