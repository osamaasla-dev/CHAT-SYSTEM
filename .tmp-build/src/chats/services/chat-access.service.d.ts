import type { Prisma } from '@prisma/client';
import { ChatRepository } from '../repositories/chat.repository';
type ChatWithParticipants = Prisma.ChatGetPayload<{
    include: {
        participants: true;
    };
}>;
export declare class ChatAccessService {
    private readonly chatRepository;
    constructor(chatRepository: ChatRepository);
    withTransaction<T>(operation: (tx: Prisma.TransactionClient) => Promise<T>): Promise<T>;
    getChatWithParticipants(chatId: string, tx?: Prisma.TransactionClient): Promise<ChatWithParticipants>;
    getChatWithParticipantsForUser(chatId: string, userId: string, tx?: Prisma.TransactionClient): Promise<ChatWithParticipants>;
    getActiveParticipantIds(chatId: string, tx?: Prisma.TransactionClient): Promise<string[]>;
    touchLastMessageAt(chatId: string, lastMessageAt: Date, tx?: Prisma.TransactionClient): Promise<void>;
}
export {};
