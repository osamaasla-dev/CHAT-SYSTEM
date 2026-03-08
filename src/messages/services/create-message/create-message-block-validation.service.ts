import { BadRequestException, Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { BlocksService } from 'src/blocks/blocks.service';
import { ChatAccessService } from 'src/chats/services/shared/chat-access.service';

type ChatWithParticipants = Awaited<
  ReturnType<ChatAccessService['getChatWithAllParticipantsForUser']>
>;

@Injectable()
export class CreateMessageBlockValidationService {
  constructor(private readonly blocksService: BlocksService) {}

  async ensureNoPrivateBlock(
    chat: ChatWithParticipants,
    senderId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<void> {
    if (chat.type !== 'PRIVATE') {
      return;
    }

    const otherParticipant = chat.participants.find(
      (participant) => participant.userId !== senderId,
    );

    if (!otherParticipant) {
      throw new BadRequestException('CHAT_PARTICIPANT_MISSING');
    }

    const hasBlock = await this.blocksService.hasBlockBetweenUsers(
      senderId,
      otherParticipant.userId,
      tx,
    );

    if (hasBlock) {
      throw new BadRequestException('BLOCKED');
    }
  }
}
