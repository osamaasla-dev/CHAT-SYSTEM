import { Injectable } from '@nestjs/common';
import type { ChatListResult } from '../../types/chat.types';
import type { CollectChatItemsResult } from '../../types/get-chats.types';
import { encodeChatListCursor } from '../../utils/chat-list-cursor.util';

@Injectable()
export class GetChatsResponseBuilderService {
  build(limit: number, collected: CollectChatItemsResult): ChatListResult {
    if (collected.items.length <= limit) {
      return {
        items: collected.items,
        meta: {
          limit,
          nextCursor: null,
        },
      };
    }

    const trimmedItems = collected.items.slice(0, limit);
    const cursorAnchor = collected.cursorAnchors[limit - 1];

    return {
      items: trimmedItems,
      meta: {
        limit,
        nextCursor: cursorAnchor
          ? encodeChatListCursor({ id: cursorAnchor.id })
          : null,
      },
    };
  }
}
