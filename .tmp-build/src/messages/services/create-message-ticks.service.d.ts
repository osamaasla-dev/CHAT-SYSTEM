import type { Prisma } from '@prisma/client';
import { MessageReceiptVisibilityService } from './message-receipt-visibility.service';
import type { RecipientContextMap } from '../types/create-message.types';
import type { MessageTickState } from '../types/message-realtime.types';
export declare class CreateMessageTicksService {
    private readonly messageReceiptVisibilityService;
    constructor(messageReceiptVisibilityService: MessageReceiptVisibilityService);
    computeSenderTick(params: {
        senderId: string;
        recipientIds: string[];
        recipientContext: RecipientContextMap;
        tx?: Prisma.TransactionClient;
    }): Promise<MessageTickState>;
}
