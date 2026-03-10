import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { RateLimitService } from 'src/common/services/rate-limit.service';
import { BLOCK_RATE_LIMITS } from '../constants/rate-limit.constants';
import { BlockRepository } from '../repositories/block.repository';

@Injectable()
export class DeleteBlockService {
  private readonly logger = new Logger(DeleteBlockService.name);

  constructor(
    private readonly blockRepository: BlockRepository,
    private readonly rateLimitService: RateLimitService,
  ) {}

  async execute(blockerId: string, blockedId: string): Promise<void> {
    const normalizedBlockedId = blockedId.trim();

    if (normalizedBlockedId.length === 0) {
      throw new BadRequestException('INVALID_BLOCK_TARGET');
    }

    if (blockerId === normalizedBlockedId) {
      this.logger.warn('Invalid block operation: blockerId equals blockedId');
      throw new BadRequestException('Invalid block operation');
    }

    const { keyPrefix, limit, windowSeconds } = BLOCK_RATE_LIMITS.deleteBlock;

    await this.rateLimitService.enforceRateLimit({
      keyPrefix,
      identifier: blockerId,
      limit,
      windowSeconds,
      logContext: `blocks:delete blockerId=${blockerId} blockedId=${normalizedBlockedId}`,
    });

    this.logger.log(
      `Attempting to delete block: blocker=${blockerId}, blocked=${normalizedBlockedId} started`,
    );

    const result = await this.blockRepository.deleteByPair(
      blockerId,
      normalizedBlockedId,
    );

    if (result.count === 0) {
      this.logger.warn(
        `Delete block was no-op (not found): blocker=${blockerId}, blocked=${normalizedBlockedId}`,
      );
      return;
    }

    this.logger.log(
      `Block deleted successfully: blocker=${blockerId}, blocked=${normalizedBlockedId}`,
    );
  }
}
