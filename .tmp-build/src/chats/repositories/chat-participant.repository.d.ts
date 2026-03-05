import { ChatParticipant, Prisma } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
export declare class ChatParticipantRepository {
    private readonly prisma;
    constructor(prisma: PrismaService);
    private getClient;
    update(where: Prisma.ChatParticipantWhereUniqueInput, data: Prisma.ChatParticipantUpdateInput, tx?: Prisma.TransactionClient): Promise<ChatParticipant>;
}
