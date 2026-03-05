import { Block, Prisma } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
type BlockWithBlockedUser = Prisma.BlockGetPayload<{
    include: {
        blocked: {
            select: {
                id: true;
                name: true;
                username: true;
                status: true;
            };
        };
    };
}>;
export declare class BlockRepository {
    private readonly prisma;
    constructor(prisma: PrismaService);
    private getClient;
    create(data: Prisma.BlockUncheckedCreateInput, tx?: Prisma.TransactionClient): Promise<Block>;
    delete(where: Prisma.BlockWhereUniqueInput, tx?: Prisma.TransactionClient): Promise<Block>;
    findByPair(blockerId: string, blockedId: string, tx?: Prisma.TransactionClient): Promise<Block | null>;
    findByBlocker(blockerId: string, tx?: Prisma.TransactionClient): Promise<Block[]>;
    findBlockedUsersPaginated(blockerId: string, limit: number, cursor?: string, tx?: Prisma.TransactionClient): Promise<BlockWithBlockedUser[]>;
    countBlockedUsers(blockerId: string, tx?: Prisma.TransactionClient): Prisma.PrismaPromise<number>;
}
export {};
