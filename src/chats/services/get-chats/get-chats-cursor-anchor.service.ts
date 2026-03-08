import { BadRequestException, Injectable } from '@nestjs/common';
import {
  ChatRepository,
  type ChatListCursorAnchor,
} from '../../repositories/chat.repository';
import type { ChatListCursorValue } from '../../utils/chat-list-cursor.util';

@Injectable()
export class GetChatsCursorAnchorService {
  constructor(private readonly chatRepository: ChatRepository) {}

  async resolve(
    userId: string,
    cursor: ChatListCursorValue | null,
  ): Promise<ChatListCursorAnchor | null> {
    if (!cursor) {
      return null;
    }

    const anchor =
      await this.chatRepository.findPrivateChatListCursorAnchorForUser({
        chatId: cursor.id,
        userId,
      });

    if (!anchor) {
      throw new BadRequestException('INVALID_CURSOR');
    }

    return anchor;
  }
}
