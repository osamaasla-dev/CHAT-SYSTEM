import type { Prisma } from '@prisma/client';
import { BlockRepository } from './repositories/block.repository';
export declare class BlocksService {
    private readonly blockRepository;
    constructor(blockRepository: BlockRepository);
    hasBlockBetweenUsers(userId: string, otherUserId: string, tx?: Prisma.TransactionClient): Promise<boolean>;
}
