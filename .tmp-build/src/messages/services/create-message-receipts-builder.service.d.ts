import type { Prisma } from '@prisma/client';
import type { RecipientContextMap } from '../types/create-message.types';
export declare class CreateMessageReceiptsBuilderService {
    build(params: {
        participantIds: string[];
        senderId: string;
        messageId: string;
        sentAt: Date;
        recipientsContext: RecipientContextMap;
    }): Prisma.MessageReceiptUncheckedCreateInput[];
}
