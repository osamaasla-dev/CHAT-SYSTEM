import { BlockRepository } from '../repositories/block.repository';
export declare class GetBlockedUsersCountService {
    private readonly blockRepository;
    private readonly logger;
    constructor(blockRepository: BlockRepository);
    execute(userId: string): Promise<{
        count: number;
    }>;
}
