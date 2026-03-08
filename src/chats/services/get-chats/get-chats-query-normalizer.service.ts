import { BadRequestException, Injectable } from '@nestjs/common';
import type { ChatListFilter } from '../../types/chat.types';
import type {
  GetChatsExecuteParams,
  GetChatsQuery,
} from '../../types/get-chats.types';
import { decodeChatListCursor } from '../../utils/chat-list-cursor.util';

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 50;

@Injectable()
export class GetChatsQueryNormalizerService {
  normalize(params: GetChatsExecuteParams): GetChatsQuery {
    return {
      userId: params.userId,
      limit: this.normalizeLimit(params.limit),
      search: this.normalizeSearch(params.search),
      filter: this.normalizeFilter(params.filter),
      cursor: this.normalizeCursor(params.cursor),
    };
  }

  private normalizeLimit(limit?: number): number {
    const requestedLimit = limit ?? DEFAULT_LIMIT;
    return Math.min(Math.max(requestedLimit, 1), MAX_LIMIT);
  }

  private normalizeCursor(cursor?: string) {
    if (!cursor) {
      return null;
    }

    const normalized = cursor.trim();
    if (normalized.length === 0) {
      return null;
    }

    try {
      return decodeChatListCursor(normalized);
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }

      throw new BadRequestException('INVALID_CURSOR');
    }
  }

  private normalizeSearch(search?: string): string | null {
    if (!search) {
      return null;
    }

    const normalized = search.trim();
    return normalized.length > 0 ? normalized : null;
  }

  private normalizeFilter(filter?: ChatListFilter): ChatListFilter {
    return filter === 'UNREAD' ? 'UNREAD' : 'ALL';
  }
}
