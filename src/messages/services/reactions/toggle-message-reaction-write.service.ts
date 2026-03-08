import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { MessageReactionRepository } from '../../repositories/message-reaction.repository';
import { MessageRepository } from '../../repositories/message.repository';
import type { ToggleMessageReactionAction } from '../../types/toggle-message-reaction.types';

type ToggleMessageReactionWriteResult = {
  action: ToggleMessageReactionAction;
  reactions: Awaited<ReturnType<MessageReactionRepository['findByMessageId']>>;
};

@Injectable()
export class ToggleMessageReactionWriteService {
  constructor(
    private readonly messageRepository: MessageRepository,
    private readonly messageReactionRepository: MessageReactionRepository,
  ) {}

  async execute(params: {
    messageId: string;
    userId: string;
    emoji: string;
  }): Promise<ToggleMessageReactionWriteResult> {
    const { messageId, userId, emoji } = params;

    return await this.messageRepository.withTransaction(async (tx) => {
      const existingReaction =
        await this.messageReactionRepository.findByMessageAndUser(
          messageId,
          userId,
          tx,
        );

      let action: ToggleMessageReactionAction = 'ADDED';

      if (existingReaction && existingReaction.emoji === emoji) {
        await this.messageReactionRepository.deleteById(
          existingReaction.id,
          tx,
        );
        action = 'REMOVED';
      } else if (existingReaction) {
        await this.messageReactionRepository.updateEmojiById(
          existingReaction.id,
          emoji,
          tx,
        );
      } else {
        await this.createReactionWithConcurrencyFallback({
          tx,
          messageId,
          userId,
          emoji,
        });
      }

      const reactions = await this.messageReactionRepository.findByMessageId(
        messageId,
        tx,
      );

      return {
        action,
        reactions,
      };
    });
  }

  private async createReactionWithConcurrencyFallback(params: {
    tx: Prisma.TransactionClient;
    messageId: string;
    userId: string;
    emoji: string;
  }): Promise<void> {
    const { tx, messageId, userId, emoji } = params;

    try {
      await this.messageReactionRepository.create(
        {
          messageId,
          userId,
          emoji,
        },
        tx,
      );
      return;
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        const concurrentReaction =
          await this.messageReactionRepository.findByMessageAndUser(
            messageId,
            userId,
            tx,
          );

        if (!concurrentReaction) {
          throw error;
        }

        if (concurrentReaction.emoji !== emoji) {
          await this.messageReactionRepository.updateEmojiById(
            concurrentReaction.id,
            emoji,
            tx,
          );
        }

        return;
      }

      throw error;
    }
  }
}
