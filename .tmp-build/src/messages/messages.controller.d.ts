import type { CurrentUserType } from 'src/auth/types/auth.types';
import { CreateMessageDto } from './dto/create-message.dto';
import { GetChatMessagesDto } from './dto/get-chat-messages.dto';
import { CreateMessageService } from './services/create-message.service';
import { GetChatMessagesService } from './services/get-chat-messages.service';
import { MarkMessagesSeenService } from './services/mark-messages-seen.service';
import { MessageRealtimeEventsService } from './services/message-realtime-events.service';
export declare class MessagesController {
    private readonly createMessageService;
    private readonly getChatMessagesService;
    private readonly markMessagesSeenService;
    private readonly messageRealtimeEventsService;
    constructor(createMessageService: CreateMessageService, getChatMessagesService: GetChatMessagesService, markMessagesSeenService: MarkMessagesSeenService, messageRealtimeEventsService: MessageRealtimeEventsService);
    createMessage(user: CurrentUserType, dto: CreateMessageDto): Promise<{
        message: import("./types/message-realtime.types").MessageListItem;
    }>;
    getChatMessages(user: CurrentUserType, chatId: string, query: GetChatMessagesDto): Promise<import("./types/get-chat-messages.types").GetChatMessagesResult>;
    markChatMessagesSeen(user: CurrentUserType, chatId: string): Promise<{
        updatedCount: number;
        messageIds: string[];
    }>;
}
