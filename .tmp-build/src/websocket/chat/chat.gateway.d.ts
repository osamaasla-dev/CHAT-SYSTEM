import { OnGatewayConnection, OnGatewayDisconnect, OnGatewayInit } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { AccessTokenService } from 'src/auth/modules/token/services/access-token.service';
import { BlocksService } from 'src/blocks/blocks.service';
import { ChatAccessService } from 'src/chats/services/chat-access.service';
import { MarkMessagesSeenService } from 'src/messages/services/mark-messages-seen.service';
import { MessageRealtimeStateService } from 'src/messages/services/message-realtime-state.service';
import { SyncDeliveredMessagesService } from 'src/messages/services/sync-delivered-messages.service';
import { MessageRealtimeEventsService } from 'src/messages/services/message-realtime-events.service';
import { SessionPresenceService } from 'src/presence/services/session-presence.service';
import { UserPresenceService } from 'src/presence/services/user-presence.service';
import { UserStateService } from 'src/presence/services/user-state.service';
import { SessionRevocationService } from 'src/sessions/services/session-revocation.service';
import { PrivacyService } from 'src/settings/features/privacy/privacy.service';
export declare class ChatGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
    private readonly accessTokenService;
    private readonly sessionRevocationService;
    private readonly sessionPresenceService;
    private readonly userPresenceService;
    private readonly userStateService;
    private readonly blocksService;
    private readonly privacyService;
    private readonly chatAccessService;
    private readonly messageRealtimeStateService;
    private readonly markMessagesSeenService;
    private readonly syncDeliveredMessagesService;
    private readonly messageRealtimeEventsService;
    private readonly logger;
    server: Server;
    constructor(accessTokenService: AccessTokenService, sessionRevocationService: SessionRevocationService, sessionPresenceService: SessionPresenceService, userPresenceService: UserPresenceService, userStateService: UserStateService, blocksService: BlocksService, privacyService: PrivacyService, chatAccessService: ChatAccessService, messageRealtimeStateService: MessageRealtimeStateService, markMessagesSeenService: MarkMessagesSeenService, syncDeliveredMessagesService: SyncDeliveredMessagesService, messageRealtimeEventsService: MessageRealtimeEventsService);
    afterInit(server: Server): void;
    handleConnection(socket: Socket): Promise<void>;
    handleUserUnblock(socket: Socket, data: {
        userId: string;
    }): {
        status: string;
        message: string;
    } | {
        status: string;
        message?: undefined;
    };
    handleUserBlock(socket: Socket, data: {
        userId: string;
    }): {
        status: string;
        message: string;
    } | {
        status: string;
        message?: undefined;
    };
    handlePresenceSubscribe(socket: Socket, data: {
        userId: string;
    }): Promise<{
        status: string;
        message: string;
    } | {
        status: string;
        message?: undefined;
    }>;
    handlePresenceUnsubscribe(socket: Socket, data: {
        userId: string;
    }): Promise<{
        status: string;
        message: string;
    } | {
        status: string;
        message?: undefined;
    }>;
    handleChatJoin(socket: Socket, data: {
        chatId: string;
    }): Promise<{
        status: string;
        message: string;
    } | {
        status: string;
        message?: undefined;
    }>;
    handleChatLeave(socket: Socket, data: {
        chatId: string;
    }): Promise<{
        status: string;
        message: string;
    } | {
        status: string;
        message?: undefined;
    }>;
    handleChatTyping(socket: Socket, data: {
        chatId: string;
        isTyping: boolean;
    }): Promise<{
        status: string;
        message: string;
    } | {
        status: string;
        message?: undefined;
    }>;
    handleMessageSeen(socket: Socket, data: {
        chatId: string;
    }): Promise<{
        status: string;
        message: string;
        data?: undefined;
    } | {
        status: string;
        data: {
            updatedCount: number;
            messageIds: string[];
        };
        message?: undefined;
    }>;
    handleSyncDelivered(socket: Socket): Promise<{
        status: string;
        data: {
            updatedCount: number;
            messageIds: string[];
        };
        message?: undefined;
    } | {
        status: string;
        message: string;
        data?: undefined;
    }>;
    handleDisconnect(socket: Socket): Promise<void>;
    private syncDeliveredAndBroadcast;
    private resolveWsErrorMessage;
}
