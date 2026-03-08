import { BadRequestException, Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { BlocksService } from 'src/blocks/blocks.service';
import { ChatAccessService } from 'src/chats/services/shared/chat-access.service';

@Injectable()
export class MarkMessagesSeenValidationService {
  constructor(
    private readonly chatAccessService: ChatAccessService,
    private readonly blocksService: BlocksService,
  ) {}

  async ensureCanMarkSeen(
    chatId: string,
    userId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<void> {
    const chat = await this.chatAccessService.getChatWithParticipantsForUser(
      chatId,
      userId,
      tx,
    );

    if (chat.type !== 'PRIVATE') {
      return;
    }

    const otherParticipant = chat.participants.find(
      (participant) => participant.userId !== userId,
    );

    if (!otherParticipant) {
      throw new BadRequestException('CHAT_PARTICIPANT_MISSING');
    }

    const hasBlock = await this.blocksService.hasBlockBetweenUsers(
      userId,
      otherParticipant.userId,
      tx,
    );

    if (hasBlock) {
      throw new BadRequestException('BLOCKED');
    }
  }
}
