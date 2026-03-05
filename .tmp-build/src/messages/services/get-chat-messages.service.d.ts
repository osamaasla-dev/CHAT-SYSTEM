import { ChatAccessService } from 'src/chats/services/chat-access.service';
import { MessageRepository } from '../repositories/message.repository';
import { MessageReceiptVisibilityService } from './message-receipt-visibility.service';
import { GetChatMessagesPresentationService } from './get-chat-messages-presentation.service';
import type { GetChatMessagesResult } from '../types/get-chat-messages.types';
export declare class GetChatMessagesService {
    private readonly messageRepository;
    private readonly chatAccessService;
    private readonly messageReceiptVisibilityService;
    private readonly getChatMessagesPresentationService;
    private readonly logger;
    constructor(messageRepository: MessageRepository, chatAccessService: ChatAccessService, messageReceiptVisibilityService: MessageReceiptVisibilityService, getChatMessagesPresentationService: GetChatMessagesPresentationService);
    execute(params: {
        chatId: string;
        userId: string;
        limit?: number;
        cursor?: string;
    }): Promise<GetChatMessagesResult>;
}
