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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var ChatGateway_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatGateway = void 0;
const common_1 = require("@nestjs/common");
const websockets_1 = require("@nestjs/websockets");
const socket_io_1 = require("socket.io");
const access_token_service_1 = require("src/auth/modules/token/services/access-token.service");
const blocks_service_1 = require("src/blocks/blocks.service");
const chat_access_service_1 = require("src/chats/services/chat-access.service");
const mark_messages_seen_service_1 = require("src/messages/services/mark-messages-seen.service");
const message_realtime_state_service_1 = require("src/messages/services/message-realtime-state.service");
const sync_delivered_messages_service_1 = require("src/messages/services/sync-delivered-messages.service");
const message_realtime_events_service_1 = require("src/messages/services/message-realtime-events.service");
const session_presence_service_1 = require("src/presence/services/session-presence.service");
const user_presence_service_1 = require("src/presence/services/user-presence.service");
const user_state_service_1 = require("src/presence/services/user-state.service");
const session_revocation_service_1 = require("src/sessions/services/session-revocation.service");
const privacy_service_1 = require("src/settings/features/privacy/privacy.service");
const ws_session_guard_1 = require("../guards/ws-session.guard");
const ws_auth_middleware_1 = require("../middlewares/ws-auth.middleware");
let ChatGateway = ChatGateway_1 = class ChatGateway {
    accessTokenService;
    sessionRevocationService;
    sessionPresenceService;
    userPresenceService;
    userStateService;
    blocksService;
    privacyService;
    chatAccessService;
    messageRealtimeStateService;
    markMessagesSeenService;
    syncDeliveredMessagesService;
    messageRealtimeEventsService;
    logger = new common_1.Logger(ChatGateway_1.name);
    server;
    constructor(accessTokenService, sessionRevocationService, sessionPresenceService, userPresenceService, userStateService, blocksService, privacyService, chatAccessService, messageRealtimeStateService, markMessagesSeenService, syncDeliveredMessagesService, messageRealtimeEventsService) {
        this.accessTokenService = accessTokenService;
        this.sessionRevocationService = sessionRevocationService;
        this.sessionPresenceService = sessionPresenceService;
        this.userPresenceService = userPresenceService;
        this.userStateService = userStateService;
        this.blocksService = blocksService;
        this.privacyService = privacyService;
        this.chatAccessService = chatAccessService;
        this.messageRealtimeStateService = messageRealtimeStateService;
        this.markMessagesSeenService = markMessagesSeenService;
        this.syncDeliveredMessagesService = syncDeliveredMessagesService;
        this.messageRealtimeEventsService = messageRealtimeEventsService;
    }
    afterInit(server) {
        this.messageRealtimeEventsService.bindServer(server);
        const authMiddleware = (0, ws_auth_middleware_1.createWsAuthMiddleware)(this.accessTokenService, this.sessionRevocationService);
        server.use((socket, next) => {
            void authMiddleware(socket, next);
        });
    }
    async handleConnection(socket) {
        const currentUser = socket.user;
        if (!currentUser?.id || !currentUser.sessionId) {
            this.logger.warn(`Rejecting socket ${socket.id} because auth context is missing`);
            socket.emit('unauthorized', { reason: 'UNAUTHORIZED' });
            socket.disconnect(true);
            return;
        }
        const { id: userId, sessionId } = currentUser;
        const wasOnline = await this.userPresenceService.isUserOnline(userId);
        await this.sessionPresenceService.handleNewSocket(sessionId, socket, this.server);
        await socket.join(`user:${userId}`);
        await this.userPresenceService.addSessionToUser(userId, sessionId);
        await this.syncDeliveredAndBroadcast(userId);
        const presenceHidden = await this.privacyService.isPresenceHidden(userId);
        if (!wasOnline) {
            await this.userStateService.setUserState({
                userId,
                status: 'online',
            });
            if (!presenceHidden) {
                this.server
                    .to(`chat:presence:user:${userId}`)
                    .emit('chat:presence:update', {
                    userId,
                    status: 'online',
                });
            }
        }
    }
    handleUserUnblock(socket, data) {
        const { userId } = data;
        if (!userId) {
            return { status: 'error', message: 'userId is required' };
        }
        const currentUserId = socket.user.id;
        this.server.to(`user:${userId}`).emit('user:unblock', {
            userId: currentUserId,
        });
        return { status: 'success' };
    }
    handleUserBlock(socket, data) {
        const { userId } = data;
        if (!userId) {
            return { status: 'error', message: 'userId is required' };
        }
        const currentUserId = socket.user.id;
        this.server.to(`user:${userId}`).emit('user:block', {
            userId: currentUserId,
        });
        return { status: 'success' };
    }
    async handlePresenceSubscribe(socket, data) {
        const { userId } = data;
        if (!userId) {
            return { status: 'error', message: 'userId is required' };
        }
        const currentUserId = socket.user.id;
        const hasBlock = await this.blocksService.hasBlockBetweenUsers(currentUserId, userId);
        if (hasBlock) {
            return { status: 'error', message: 'blocked' };
        }
        const [targetPresenceHidden, currentPresenceHidden] = await Promise.all([
            this.privacyService.isPresenceHidden(userId),
            this.privacyService.isPresenceHidden(currentUserId),
        ]);
        if (targetPresenceHidden || currentPresenceHidden) {
            return { status: 'error', message: 'presence_hidden' };
        }
        await socket.join(`chat:presence:user:${userId}`);
        return { status: 'success' };
    }
    async handlePresenceUnsubscribe(socket, data) {
        const { userId } = data;
        if (!userId) {
            return { status: 'error', message: 'userId is required' };
        }
        await socket.leave(`chat:presence:user:${userId}`);
        return { status: 'success' };
    }
    async handleChatJoin(socket, data) {
        const { chatId } = data;
        if (!chatId) {
            return { status: 'error', message: 'chatId is required' };
        }
        const userId = socket.user.id;
        await this.chatAccessService.getChatWithParticipantsForUser(chatId, userId);
        await socket.join(`chat:room:${chatId}`);
        await this.messageRealtimeStateService.openChatView(userId, chatId, socket.id);
        return { status: 'success' };
    }
    async handleChatLeave(socket, data) {
        const { chatId } = data;
        if (!chatId) {
            return { status: 'error', message: 'chatId is required' };
        }
        const userId = socket.user.id;
        await socket.leave(`chat:room:${chatId}`);
        await this.messageRealtimeStateService.closeChatView(userId, chatId, socket.id);
        return { status: 'success' };
    }
    async handleChatTyping(socket, data) {
        const { chatId, isTyping } = data;
        if (!chatId || typeof isTyping !== 'boolean') {
            return { status: 'error', message: 'invalid payload' };
        }
        const userId = socket.user.id;
        const chat = await this.chatAccessService.getChatWithParticipantsForUser(chatId, userId);
        if (chat.type === 'PRIVATE') {
            const otherParticipant = chat.participants.find((participant) => participant.userId !== userId);
            if (otherParticipant) {
                const hasBlock = await this.blocksService.hasBlockBetweenUsers(userId, otherParticipant.userId);
                if (hasBlock) {
                    return { status: 'error', message: 'BLOCKED' };
                }
            }
        }
        socket.to(`chat:room:${chatId}`).emit('chat:typing', {
            chatId,
            userId,
            isTyping,
        });
        return { status: 'success' };
    }
    async handleMessageSeen(socket, data) {
        const { chatId } = data;
        if (!chatId) {
            return { status: 'error', message: 'chatId is required' };
        }
        try {
            const result = await this.markMessagesSeenService.execute({
                chatId,
                userId: socket.user.id,
            });
            this.messageRealtimeEventsService.emitReceiptUpdates(result.realtimeUpdates);
            return {
                status: 'success',
                data: {
                    updatedCount: result.updatedCount,
                    messageIds: result.messageIds,
                },
            };
        }
        catch (error) {
            return {
                status: 'error',
                message: this.resolveWsErrorMessage(error),
            };
        }
    }
    async handleSyncDelivered(socket) {
        try {
            const result = await this.syncDeliveredMessagesService.execute(socket.user.id);
            this.messageRealtimeEventsService.emitReceiptUpdates(result.realtimeUpdates);
            return {
                status: 'success',
                data: {
                    updatedCount: result.updatedCount,
                    messageIds: result.messageIds,
                },
            };
        }
        catch (error) {
            return {
                status: 'error',
                message: this.resolveWsErrorMessage(error),
            };
        }
    }
    async handleDisconnect(socket) {
        const currentUser = socket.user;
        if (!currentUser?.id || !currentUser.sessionId) {
            return;
        }
        const { id: userId, sessionId } = currentUser;
        await this.messageRealtimeStateService.clearSocketViews(userId, socket.id);
        await this.sessionPresenceService.clearSessionPresence(sessionId);
        await this.userPresenceService.removeSessionFromUser(userId, sessionId);
        const isOnline = await this.userPresenceService.isUserOnline(userId);
        if (!isOnline) {
            const timestamp = new Date().toISOString();
            await this.userStateService.setUserState({
                userId,
                status: 'offline',
                lastSeen: timestamp,
            });
            const presenceHidden = await this.privacyService.isPresenceHidden(userId);
            if (!presenceHidden) {
                this.server
                    .to(`chat:presence:user:${userId}`)
                    .emit('chat:presence:update', {
                    userId,
                    status: 'offline',
                    timestamp,
                });
            }
        }
    }
    async syncDeliveredAndBroadcast(userId) {
        try {
            const result = await this.syncDeliveredMessagesService.execute(userId);
            this.messageRealtimeEventsService.emitReceiptUpdates(result.realtimeUpdates);
        }
        catch (error) {
            this.logger.error(`Failed to sync delivered messages for connected user ${userId}`, error);
        }
    }
    resolveWsErrorMessage(error) {
        if (error instanceof common_1.HttpException) {
            const response = error.getResponse();
            if (typeof response === 'string') {
                return response;
            }
            if (typeof response === 'object' && response && 'message' in response) {
                const message = response.message;
                if (typeof message === 'string') {
                    return message;
                }
                if (Array.isArray(message) && typeof message[0] === 'string') {
                    return message[0];
                }
            }
        }
        if (error instanceof Error && error.message) {
            return error.message;
        }
        return 'FAILED';
    }
};
exports.ChatGateway = ChatGateway;
__decorate([
    (0, websockets_1.WebSocketServer)(),
    __metadata("design:type", socket_io_1.Server)
], ChatGateway.prototype, "server", void 0);
__decorate([
    (0, websockets_1.SubscribeMessage)('user:unblock'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", void 0)
], ChatGateway.prototype, "handleUserUnblock", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('user:block'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", void 0)
], ChatGateway.prototype, "handleUserBlock", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('chat:presence:subscribe'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", Promise)
], ChatGateway.prototype, "handlePresenceSubscribe", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('chat:presence:unsubscribe'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", Promise)
], ChatGateway.prototype, "handlePresenceUnsubscribe", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('chat:join'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", Promise)
], ChatGateway.prototype, "handleChatJoin", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('chat:leave'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", Promise)
], ChatGateway.prototype, "handleChatLeave", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('chat:typing'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", Promise)
], ChatGateway.prototype, "handleChatTyping", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('message:seen'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", Promise)
], ChatGateway.prototype, "handleMessageSeen", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('message:sync-delivered'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket]),
    __metadata("design:returntype", Promise)
], ChatGateway.prototype, "handleSyncDelivered", null);
exports.ChatGateway = ChatGateway = ChatGateway_1 = __decorate([
    (0, common_1.UseGuards)(ws_session_guard_1.WsSessionGuard),
    (0, websockets_1.WebSocketGateway)({
        cors: {
            origin: 'http://localhost:5173',
            credentials: true,
        },
    }),
    __metadata("design:paramtypes", [access_token_service_1.AccessTokenService,
        session_revocation_service_1.SessionRevocationService,
        session_presence_service_1.SessionPresenceService,
        user_presence_service_1.UserPresenceService,
        user_state_service_1.UserStateService,
        blocks_service_1.BlocksService,
        privacy_service_1.PrivacyService,
        chat_access_service_1.ChatAccessService,
        message_realtime_state_service_1.MessageRealtimeStateService,
        mark_messages_seen_service_1.MarkMessagesSeenService,
        sync_delivered_messages_service_1.SyncDeliveredMessagesService,
        message_realtime_events_service_1.MessageRealtimeEventsService])
], ChatGateway);
//# sourceMappingURL=chat.gateway.js.map