import { Injectable } from '@nestjs/common';
import { MediaUrlService } from 'src/media/services/media-url.service';
import { CanViewAvatarViaUsersRepoService } from 'src/users/features/profile/services/can-view-avatar-via-users-repo.service';
import type {
  MessageReactionEmojiCountRow,
  MessageReactionWithUserRow,
} from '../../repositories/message-reaction.repository';
import type {
  MessageReactionListItem,
  MessageReactionTabItem,
} from '../../types/get-message-reactions.types';

@Injectable()
export class GetMessageReactionsPresentationService {
  constructor(
    private readonly canViewAvatarService: CanViewAvatarViaUsersRepoService,
    private readonly mediaUrlService: MediaUrlService,
  ) {}

  toTabItems(
    countRows: MessageReactionEmojiCountRow[],
  ): MessageReactionTabItem[] {
    return countRows.map((item) => ({
      emoji: item.emoji,
      count: item.count,
    }));
  }

  async toReactionListItem(params: {
    row: MessageReactionWithUserRow;
    viewerId: string;
  }): Promise<MessageReactionListItem> {
    const { row, viewerId } = params;

    return {
      reactionId: row.id,
      userId: row.userId,
      name: row.user.name,
      avatarUrl: await this.resolveAvatarUrl({
        ownerId: row.userId,
        viewerId,
        avatarPublicId: row.user.avatarMedia?.publicId ?? null,
      }),
      emoji: row.emoji,
      createdAt: row.createdAt.toISOString(),
      isMe: row.userId === viewerId,
    };
  }

  async toReactionListItems(params: {
    rows: MessageReactionWithUserRow[];
    viewerId: string;
  }): Promise<MessageReactionListItem[]> {
    const { rows, viewerId } = params;

    const items = await Promise.all(
      rows.map((row) => this.toReactionListItem({ row, viewerId })),
    );

    return items;
  }

  private async resolveAvatarUrl(params: {
    ownerId: string;
    viewerId: string;
    avatarPublicId: string | null;
  }): Promise<string | null> {
    const { ownerId, viewerId, avatarPublicId } = params;
    if (!avatarPublicId) {
      return null;
    }

    const canViewAvatar = await this.canViewAvatarService.canViewAvatar({
      ownerId,
      viewerId,
    });

    if (!canViewAvatar) {
      return null;
    }

    return this.mediaUrlService.generateUrl({
      publicId: avatarPublicId,
    }).url;
  }
}
