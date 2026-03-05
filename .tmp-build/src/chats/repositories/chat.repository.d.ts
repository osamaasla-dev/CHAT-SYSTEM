import { Prisma } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import type { PrivateChatWithOtherParticipant } from '../types/chat.types';
export declare class ChatRepository {
    private readonly prisma;
    constructor(prisma: PrismaService);
    private getClient;
    withTransaction<T>(operation: (tx: Prisma.TransactionClient) => Promise<T>): Promise<T>;
    createPrivateChat(privateKey: string, currentUserId: string, otherUserId: string, tx?: Prisma.TransactionClient): Promise<PrivateChatWithOtherParticipant>;
    findPrivateChatByKey(privateKey: string, currentUserId: string, tx?: Prisma.TransactionClient): Promise<PrivateChatWithOtherParticipant | null>;
    findByIdWithParticipants(chatId: string, tx?: Prisma.TransactionClient): Promise<Prisma.ChatGetPayload<{
        include: {
            participants: true;
        };
    }> | null>;
    findByIdWithParticipantsForUser(chatId: string, userId: string, tx?: Prisma.TransactionClient): Promise<Prisma.ChatGetPayload<{
        include: {
            participants: true;
        };
    }> | null>;
    updateLastMessageAt(chatId: string, lastMessageAt: Date, tx?: Prisma.TransactionClient): Promise<void>;
}
