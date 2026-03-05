import { MessageReceipt, Prisma } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
export type PendingSeenReceiptRow = {
    messageId: string;
};
export type PendingDeliveryReceiptRow = {
    messageId: string;
    message: {
        chatId: string;
        senderId: string;
    };
};
export declare class MessageReceiptRepository {
    private readonly prisma;
    constructor(prisma: PrismaService);
    private getClient;
    createMany(data: Prisma.MessageReceiptUncheckedCreateInput[], tx?: Prisma.TransactionClient): Prisma.PrismaPromise<Prisma.BatchPayload>;
    findByMessageAndUser(messageId: string, userId: string, tx?: Prisma.TransactionClient): Promise<MessageReceipt | null>;
    markMessagesSeenInChatForUser(chatId: string, userId: string, seenAt: Date, tx?: Prisma.TransactionClient): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateOne(messageId: string, userId: string, data: Prisma.MessageReceiptUncheckedUpdateInput, tx?: Prisma.TransactionClient): Promise<MessageReceipt>;
    findPendingMessageIdsToMarkSeen(chatId: string, userId: string, tx?: Prisma.TransactionClient): Promise<PendingSeenReceiptRow[]>;
    findPendingDeliveriesForUser(userId: string, tx?: Prisma.TransactionClient): Promise<PendingDeliveryReceiptRow[]>;
    markMessagesDeliveredForUser(userId: string, deliveredAt: Date, tx?: Prisma.TransactionClient): Prisma.PrismaPromise<Prisma.BatchPayload>;
}
