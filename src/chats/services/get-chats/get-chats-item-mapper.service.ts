import { Injectable, Logger } from '@nestjs/common';
import { PrivacyLevel } from '@prisma/client';
import { MediaUrlService } from 'src/media/services/media-url.service';
import type {
  ChatListMessageSummaryInput,
  ChatListMessageSummaryResult,
} from 'src/messages/services/shared/get-chat-list-message-summary.service';
import type { ChatListItem, PrivateChatListRow } from '../../types/chat.types';

export interface ChatRowContext {
  myParticipant: PrivateChatListRow['participants'][number];
  otherParticipant: PrivateChatListRow['participants'][number];
}

export interface ChatListBatchEntry {
  row: PrivateChatListRow;
  context: ChatRowContext;
}

@Injectable()
export class GetChatsItemMapperService {
  private readonly logger = new Logger(GetChatsItemMapperService.name);

  constructor(private readonly mediaUrlService: MediaUrlService) {}

  buildBatchEntries(
    rows: PrivateChatListRow[],
    viewerId: string,
  ): ChatListBatchEntry[] {
    const entries: ChatListBatchEntry[] = [];

    for (const row of rows) {
      const context = this.getChatRowContext(row, viewerId);
      if (!context) {
        continue;
      }

      entries.push({ row, context });
    }

    return entries;
  }

  buildSummaryInputs(
    entries: ChatListBatchEntry[],
  ): ChatListMessageSummaryInput[] {
    return entries.map(({ row, context }) => ({
      chatId: row.id,
      clearChatAt: context.myParticipant.clearChatAt ?? null,
      recipientIds: [context.otherParticipant.userId],
    }));
  }

  toListItems(
    entries: ChatListBatchEntry[],
    summaries: Map<string, ChatListMessageSummaryResult>,
  ): ChatListItem[] {
    return entries.map(({ row, context }) =>
      this.toListItem(row, context, summaries.get(row.id)),
    );
  }

  private toListItem(
    row: PrivateChatListRow,
    context: ChatRowContext,
    summary?: ChatListMessageSummaryResult,
  ): ChatListItem {
    const { myParticipant, otherParticipant } = context;

    let avatarUrl: string | null = null;
    if (
      otherParticipant.user.avatarMedia &&
      this.canViewAvatar(otherParticipant.user)
    ) {
      const { url } = this.mediaUrlService.generateUrl({
        publicId: otherParticipant.user.avatarMedia.publicId,
      });
      avatarUrl = url;
    }

    return {
      id: row.id,
      createdAt: row.createdAt.toISOString(),
      notificationsMuted: myParticipant.notificationsMuted,
      muteUntil: myParticipant.muteUntil?.toISOString() ?? null,
      unreadCount: myParticipant.unreadCount,
      lastMessage: summary?.lastMessage ?? null,
      otherUser: {
        id: otherParticipant.user.id,
        name: otherParticipant.user.name,
        username: otherParticipant.user.username,
        avatarUrl,
        status: otherParticipant.user.status,
        isBlockedByMe: otherParticipant.user.blocksReceived.length > 0,
        isBlockedByOther: otherParticipant.user.blocksInitiated.length > 0,
      },
    };
  }

  private getChatRowContext(
    row: PrivateChatListRow,
    viewerId: string,
  ): ChatRowContext | null {
    const myParticipant = row.participants.find(
      (participant) => participant.userId === viewerId,
    );
    const otherParticipant = row.participants.find(
      (participant) => participant.userId !== viewerId,
    );

    if (!myParticipant || !otherParticipant) {
      this.logger.warn(
        `Skipping malformed private chat row chatId=${row.id} viewerId=${viewerId}`,
      );
      return null;
    }

    return {
      myParticipant,
      otherParticipant,
    };
  }

  private canViewAvatar(
    user: PrivateChatListRow['participants'][number]['user'],
  ): boolean {
    const visibility = user.settings?.avatarVisibility ?? PrivacyLevel.CONTACTS;

    switch (visibility) {
      case PrivacyLevel.ALL:
        return true;
      case PrivacyLevel.ONLY_ME:
        return false;
      case PrivacyLevel.CONTACTS:
      default:
        return user.contactsOwned.length > 0;
    }
  }
}
