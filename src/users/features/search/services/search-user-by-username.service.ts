import { BadRequestException, Injectable } from '@nestjs/common';
import { UsersRepository } from 'src/users/repositories/users.repository';
import { SearchUserResult } from '../types/search-user.types';
import { RateLimitService } from 'src/common/services/rate-limit.service';
import { SEARCH_RATE_LIMITS } from '../constants/rate-limit.constants';
import { CanViewAvatarViaUsersRepoService } from 'src/users/features/profile/services/can-view-avatar-via-users-repo.service';
import { MediaUrlService } from 'src/media/services/media-url.service';

@Injectable()
export class SearchUserByUsernameService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly rateLimitService: RateLimitService,
    private readonly canViewAvatarService: CanViewAvatarViaUsersRepoService,
    private readonly mediaUrlService: MediaUrlService,
  ) {}

  async execute(
    currentUserId: string,
    username: string,
  ): Promise<SearchUserResult> {
    const normalizedCurrentUserId = currentUserId.trim();
    const normalizedUsername = username.trim().toLowerCase();

    if (!normalizedCurrentUserId || !normalizedUsername) {
      throw new BadRequestException('USER_NOT_FOUND_OR_UNAVAILABLE');
    }

    const { keyPrefix, limit, windowSeconds } =
      SEARCH_RATE_LIMITS.searchByUsername;

    await this.rateLimitService.enforceRateLimit({
      keyPrefix,
      identifier: normalizedCurrentUserId,
      limit,
      windowSeconds,
      logContext: `search:user:username userId=${normalizedCurrentUserId} username=${normalizedUsername}`,
    });

    const targetUser = await this.usersRepository.findForUsernameSearch(
      normalizedUsername,
      normalizedCurrentUserId,
    );

    if (!targetUser || targetUser.id === normalizedCurrentUserId) {
      throw new BadRequestException('USER_NOT_FOUND_OR_UNAVAILABLE');
    }

    if (targetUser.blocksInitiated.length > 0) {
      throw new BadRequestException('USER_NOT_FOUND_OR_UNAVAILABLE');
    }

    if (targetUser.status !== 'ACTIVE') {
      throw new BadRequestException('USER_NOT_FOUND_OR_UNAVAILABLE');
    }

    let avatarUrl: string | null = null;

    if (targetUser.avatarMedia) {
      const canView = await this.canViewAvatarService.canViewAvatar({
        viewerId: normalizedCurrentUserId,
        ownerId: targetUser.id,
      });

      if (canView) {
        const { url } = this.mediaUrlService.generateUrl({
          publicId: targetUser.avatarMedia.publicId,
        });
        avatarUrl = url;
      }
    }

    return {
      user: {
        id: targetUser.id,
        name: targetUser.name,
        username: targetUser.username,
        avatarUrl,
        status: targetUser.status,
      },
      isBlockedByMe: targetUser.blocksReceived.length > 0,
      isInMyContacts: targetUser.contactsReceived.length > 0,
    };
  }
}
