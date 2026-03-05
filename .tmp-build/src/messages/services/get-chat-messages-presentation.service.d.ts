import type { ChatMessageWithReceiptsRow } from '../repositories/message.repository';
import type { MessageListItem } from '../types/message-realtime.types';
export declare class GetChatMessagesPresentationService {
    toItems(params: {
        rows: ChatMessageWithReceiptsRow[];
        viewerId: string;
        recipientIds: string[];
        canShowAdvancedTicksForMessage: (messageCreatedAt: Date) => boolean;
    }): MessageListItem[];
}
