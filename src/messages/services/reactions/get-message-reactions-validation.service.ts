import { BadRequestException, Injectable } from '@nestjs/common';
import type { Message } from '@prisma/client';
import { ChatAccessService } from 'src/chats/services/shared/chat-access.service';
import { MessageRepository } from '../../repositories/message.repository';

type GetMessageReactionsValidationResult = {
  message: Message;
  filterEmoji: string | null;
};

@Injectable()
export class GetMessageReactionsValidationService {
  constructor(
    private readonly messageRepository: MessageRepository,
    private readonly chatAccessService: ChatAccessService,
  ) {}

  async validateAndLoad(params: {
    messageId: string;
    userId: string;
    emoji?: string;
  }): Promise<GetMessageReactionsValidationResult> {
    const messageId = params.messageId.trim();
    if (!messageId) {
      throw new BadRequestException('INVALID_MESSAGE_ID');
    }

    const normalizedEmoji = this.normalizeEmoji(params.emoji);

    const message = await this.messageRepository.findById(messageId);
    if (!message) {
      throw new BadRequestException('MESSAGE_NOT_FOUND');
    }

    if (message.deletedAt) {
      throw new BadRequestException('MESSAGE_ALREADY_DELETED');
    }

    await this.chatAccessService.getChatWithParticipantsForUser(
      message.chatId,
      params.userId,
    );

    return {
      message,
      filterEmoji: normalizedEmoji,
    };
  }

  private normalizeEmoji(rawEmoji?: string): string | null {
    if (typeof rawEmoji !== 'string') {
      return null;
    }

    const normalized = rawEmoji.trim();
    return normalized.length > 0 ? normalized : null;
  }
}
