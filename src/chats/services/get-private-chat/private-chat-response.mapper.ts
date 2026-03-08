import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import {
  PrivateChatResponse,
  PrivateChatWithOtherParticipant,
} from '../../types/chat.types';
import { CanViewAvatarViaUsersRepoService } from 'src/users/features/profile/services/can-view-avatar-via-users-repo.service';
import { MediaUrlService } from 'src/media/services/media-url.service';

@Injectable()
export class PrivateChatResponseMapper {
  private readonly logger = new Logger(PrivateChatResponseMapper.name);

  constructor(
    private readonly canViewAvatarService: CanViewAvatarViaUsersRepoService,
    private readonly mediaUrlService: MediaUrlService,
  ) {}

  async toPrivateChatResponse(
    chat: PrivateChatWithOtherParticipant,
    viewerId: string,
  ): Promise<PrivateChatResponse> {
    const otherParticipantWrapper = chat.participants.find(
      (p) => p.userId !== viewerId,
    );

    if (!otherParticipantWrapper) {
      this.logger.error(
        `toPrivateChatResponse: other participant not found for chat ${chat.id}`,
      );
      throw new BadRequestException('CHAT_PARTICIPANT_NOT_FOUND');
    }

    const otherParticipant = otherParticipantWrapper.user;

    const myParticipant = chat.participants.find((p) => p.userId === viewerId);

    const notificationsMuted = myParticipant?.notificationsMuted ?? false;
    const muteUntil = myParticipant?.muteUntil
      ? myParticipant.muteUntil.toISOString()
      : null;

    let avatarUrl: string | null = null;

    const isBlockedByMe =
      Array.isArray(otherParticipant.blocksReceived) &&
      otherParticipant.blocksReceived.length > 0;
    const isBlockedByOther =
      Array.isArray(otherParticipant.blocksInitiated) &&
      otherParticipant.blocksInitiated.length > 0;

    if (otherParticipant.avatarMedia) {
      const canView = await this.canViewAvatarService.canViewAvatar({
        viewerId,
        ownerId: otherParticipant.id,
      });

      if (canView) {
        const { url } = this.mediaUrlService.generateUrl({
          publicId: otherParticipant.avatarMedia.publicId,
        });
        avatarUrl = url;
      }
    }

    return {
      id: chat.id,
      createdAt: chat.createdAt.toISOString(),
      notificationsMuted,
      muteUntil,
      otherUser: {
        id: otherParticipant.id,
        name: otherParticipant.name,
        username: otherParticipant.username,
        avatarUrl,
        status: otherParticipant.status,
        isBlockedByMe,
        isBlockedByOther,
      },
    };
  }
}
