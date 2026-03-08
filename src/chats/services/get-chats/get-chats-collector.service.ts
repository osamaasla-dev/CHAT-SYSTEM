import { Injectable } from '@nestjs/common';
import { GetChatListMessageSummaryService } from 'src/messages/services/shared/get-chat-list-message-summary.service';
import {
  type ChatListCursorAnchor,
  ChatRepository,
} from '../../repositories/chat.repository';
import type { PrivateChatListRow } from '../../types/chat.types';
import type {
  CollectChatItemsParams,
  CollectChatItemsResult,
} from '../../types/get-chats.types';
import { GetChatsItemMapperService } from './get-chats-item-mapper.service';

@Injectable()
export class GetChatsCollectorService {
  constructor(
    private readonly chatRepository: ChatRepository,
    private readonly getChatListMessageSummaryService: GetChatListMessageSummaryService,
    private readonly getChatsItemMapperService: GetChatsItemMapperService,
  ) {}

  async collect(
    params: CollectChatItemsParams,
  ): Promise<CollectChatItemsResult> {
    const rows = await this.chatRepository.findPrivateChatsForUserPaginated({
      userId: params.userId,
      limit: params.limit,
      cursorAnchor: params.cursorAnchor ?? undefined,
      search: params.search ?? undefined,
      unreadOnly: params.filter === 'UNREAD',
    });

    const entries = this.getChatsItemMapperService.buildBatchEntries(
      this.toCurrentPageRows(rows, params.limit),
      params.userId,
    );
    const summaries = await this.getChatListMessageSummaryService.executeMany({
      userId: params.userId,
      chats: this.getChatsItemMapperService.buildSummaryInputs(entries),
    });

    return {
      items: this.getChatsItemMapperService.toListItems(entries, summaries),
      cursorAnchors: entries.map((entry) => this.toCursorAnchor(entry.row)),
    };
  }

  private toCurrentPageRows(
    rows: PrivateChatListRow[],
    limit: number,
  ): PrivateChatListRow[] {
    if (rows.length <= limit) {
      return rows;
    }

    return rows.slice(0, limit + 1);
  }

  private toCursorAnchor(row: {
    id: string;
    createdAt: Date;
    lastMessageAt: Date | null;
  }): ChatListCursorAnchor {
    return {
      id: row.id,
      createdAt: row.createdAt,
      lastMessageAt: row.lastMessageAt,
    };
  }
}
