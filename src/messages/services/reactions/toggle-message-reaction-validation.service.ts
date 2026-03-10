import { BadRequestException, Injectable } from '@nestjs/common';
import type { Message } from '@prisma/client';
import { BlocksService } from 'src/blocks/blocks.service';
import { ChatAccessService } from 'src/chats/services/shared/chat-access.service';
import { RateLimitService } from 'src/common/services/rate-limit.service';
import { MESSAGE_RATE_LIMITS } from '../../constants/rate-limit.constants';
import { MessageRepository } from '../../repositories/message.repository';

type ChatWithParticipants = Awaited<
  ReturnType<ChatAccessService['getChatWithParticipantsForUser']>
>;

type ToggleMessageReactionValidationResult = {
  emoji: string;
  message: Message;
  chat: ChatWithParticipants;
};

@Injectable()
export class ToggleMessageReactionValidationService {
  constructor(
    private readonly messageRepository: MessageRepository,
    private readonly chatAccessService: ChatAccessService,
    private readonly blocksService: BlocksService,
    private readonly rateLimitService: RateLimitService,
  ) {}

  async validateAndLoad(params: {
    messageId: string;
    userId: string;
    emoji: string;
  }): Promise<ToggleMessageReactionValidationResult> {
    const messageId = params.messageId.trim();
    const { userId } = params;
    const emoji = params.emoji.trim();

    if (!messageId) {
      throw new BadRequestException('INVALID_MESSAGE_ID');
    }

    if (!emoji) {
      throw new BadRequestException('EMPTY_REACTION_EMOJI');
    }

    await this.enforceReactionRateLimit(userId, messageId);

    const message = await this.messageRepository.findById(messageId);
    if (!message) {
      throw new BadRequestException('MESSAGE_NOT_FOUND');
    }

    if (message.deletedAt) {
      throw new BadRequestException('MESSAGE_ALREADY_DELETED');
    }

    const chat = await this.chatAccessService.getChatWithParticipantsForUser(
      message.chatId,
      userId,
    );

    await this.ensureNoPrivateBlock(chat, userId);

    return {
      emoji,
      message,
      chat,
    };
  }

  private async enforceReactionRateLimit(
    userId: string,
    messageId: string,
  ): Promise<void> {
    const { keyPrefix, limit, windowSeconds } =
      MESSAGE_RATE_LIMITS.reactMessage;

    await this.rateLimitService.enforceRateLimit({
      keyPrefix,
      identifier: userId,
      limit,
      windowSeconds,
      logContext: `messages:reaction userId=${userId} messageId=${messageId}`,
    });
  }

  private async ensureNoPrivateBlock(
    chat: ChatWithParticipants,
    senderId: string,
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
    );

    if (hasBlock) {
      throw new BadRequestException('BLOCKED');
    }
  }
}
