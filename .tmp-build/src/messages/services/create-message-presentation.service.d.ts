import type { CreateMessageResult, CreatedMessageShape, RecipientContextMap } from '../types/create-message.types';
export declare class CreateMessagePresentationService {
    buildResult(params: {
        message: CreatedMessageShape;
        senderId: string;
        recipientIds: string[];
        recipientContext: RecipientContextMap;
        senderTicks: {
            visibleTicks: 1 | 2;
            isBlue: boolean;
        };
    }): CreateMessageResult;
    private toMessageListItem;
}
