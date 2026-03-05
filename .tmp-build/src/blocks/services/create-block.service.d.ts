import { RateLimitService } from 'src/common/services/rate-limit.service';
import { BlockRepository } from '../repositories/block.repository';
export declare class CreateBlockService {
    private readonly blockRepository;
    private readonly rateLimitService;
    private readonly logger;
    constructor(blockRepository: BlockRepository, rateLimitService: RateLimitService);
    execute(blockerId: string, blockedId: string): Promise<void>;
}
