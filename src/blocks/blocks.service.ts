import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { BlockRepository } from './repositories/block.repository';

@Injectable()
export class BlocksService {
  constructor(private readonly blockRepository: BlockRepository) {}

  /**
   * Check if there is any block relationship between two users
   * (either currentUser blocked targetUser OR targetUser blocked currentUser).
   */
  async hasBlockBetweenUsers(
    userId: string,
    otherUserId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<boolean> {
    const [directBlock, reverseBlock] = await Promise.all([
      this.blockRepository.findByPair(userId, otherUserId, tx),
      this.blockRepository.findByPair(otherUserId, userId, tx),
    ]);

    return Boolean(directBlock || reverseBlock);
  }
}
