import type { Prisma } from '@prisma/client';
import { BlocksService } from 'src/blocks/blocks.service';
import { ChatAccessService } from 'src/chats/services/chat-access.service';
export declare class MarkMessagesSeenValidationService {
    private readonly chatAccessService;
    private readonly blocksService;
    constructor(chatAccessService: ChatAccessService, blocksService: BlocksService);
    ensureCanMarkSeen(chatId: string, userId: string, tx?: Prisma.TransactionClient): Promise<void>;
}
