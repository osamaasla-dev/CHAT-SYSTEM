import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { RateLimitService } from 'src/common/services/rate-limit.service';
import { BLOCK_RATE_LIMITS } from '../constants/rate-limit.constants';
import { BlockRepository } from '../repositories/block.repository';

@Injectable()
export class CreateBlockService {
  private readonly logger = new Logger(CreateBlockService.name);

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

    const { keyPrefix, limit, windowSeconds } = BLOCK_RATE_LIMITS.createBlock;

    await this.rateLimitService.enforceRateLimit({
      keyPrefix,
      identifier: blockerId,
      limit,
      windowSeconds,
      logContext: `blocks:create blockerId=${blockerId} blockedId=${normalizedBlockedId}`,
    });

    this.logger.log(
      `Attempting to create block: blocker=${blockerId}, blocked=${normalizedBlockedId} started`,
    );

    try {
      await this.blockRepository.create({
        blockerId,
        blockedId: normalizedBlockedId,
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        // Duplicate block requests are treated as idempotent success.
        if (error.code === 'P2002') {
          this.logger.warn(
            `Block already exists: blocker=${blockerId}, blocked=${normalizedBlockedId}`,
          );
          return;
        }

        if (error.code === 'P2003') {
          this.logger.warn(
            `Block target user not found: blocker=${blockerId}, blocked=${normalizedBlockedId}`,
          );
          throw new BadRequestException('USER_NOT_FOUND');
        }
      }

      this.logger.error(
        `Failed to create block: blocker=${blockerId}, blocked=${normalizedBlockedId}`,
        error,
      );
      throw new BadRequestException('FAILED');
    }

    this.logger.log(
      `Block created successfully: blocker=${blockerId}, blocked=${normalizedBlockedId}`,
    );
  }
}
