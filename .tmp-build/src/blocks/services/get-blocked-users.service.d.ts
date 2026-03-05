import { BlockRepository } from '../repositories/block.repository';
import { BlockedUsersResult, GetBlockedUsersParams } from '../types/blocked-users.types';
export declare class GetBlockedUsersService {
    private readonly blockRepository;
    private readonly logger;
    constructor(blockRepository: BlockRepository);
    execute(params: GetBlockedUsersParams): Promise<BlockedUsersResult>;
}
