import { Message, Prisma } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
export type MessageSummaryRow = {
    id: string;
    chatId: string;
    senderId: string;
    createdAt: Date;
};
export type ChatMessageWithReceiptsRow = Prisma.MessageGetPayload<{
    include: {
        receipts: {
            select: {
                userId: true;
                deliveredAt: true;
                seenAt: true;
            };
        };
    };
}>;
export declare class MessageRepository {
    private readonly prisma;
    constructor(prisma: PrismaService);
    private getClient;
    withTransaction<T>(operation: (tx: Prisma.TransactionClient) => Promise<T>): Promise<T>;
    create(data: Prisma.MessageUncheckedCreateInput, tx?: Prisma.TransactionClient): Promise<Message>;
    findById(messageId: string, tx?: Prisma.TransactionClient): Promise<Message | null>;
    updateChatLastMessageAt(chatId: string, lastMessageAt: Date, tx?: Prisma.TransactionClient): Promise<void>;
    findChatMessagesPaginated(chatId: string, limit: number, cursor?: string, clearChatAt?: Date, tx?: Prisma.TransactionClient): Promise<ChatMessageWithReceiptsRow[]>;
    findSummariesByIds(messageIds: string[], tx?: Prisma.TransactionClient): Promise<MessageSummaryRow[]>;
}
