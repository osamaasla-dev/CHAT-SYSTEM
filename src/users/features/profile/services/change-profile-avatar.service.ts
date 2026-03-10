import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { UsersService } from 'src/users/users.service';
import { UsersRepository } from 'src/users/repositories/users.repository';
import { AvatarMediaService } from 'src/media/services/avatar-media.service';
import type {
  ChangeAvatarParams,
  ChangeAvatarResult,
} from '../types/my-profile.types';
import { RateLimitService } from 'src/common/services/rate-limit.service';
import { PROFILE_RATE_LIMITS } from '../constants/rate-limit.constants';

@Injectable()
export class ChangeProfileAvatarService {
  private readonly logger = new Logger(ChangeProfileAvatarService.name);
  constructor(
    private readonly usersService: UsersService,
    private readonly usersRepository: UsersRepository,
    private readonly avatarMediaService: AvatarMediaService,
    private readonly rateLimitService: RateLimitService,
  ) {}

  async execute(params: ChangeAvatarParams): Promise<ChangeAvatarResult> {
    const normalizedUserId = params.userId.trim();
    const normalizedAvatarMediaId = params.avatarMediaId.trim();

    if (!normalizedUserId) {
      throw new BadRequestException('INVALID_USER_ID');
    }

    if (!normalizedAvatarMediaId) {
      throw new BadRequestException('INVALID_AVATAR_MEDIA_ID');
    }

    this.logger.log(
      `Changing avatar for user ${normalizedUserId} using media ${normalizedAvatarMediaId} started`,
    );

    const { keyPrefix, limit, windowSeconds } =
      PROFILE_RATE_LIMITS.changeAvatar;

    await this.rateLimitService.enforceRateLimit({
      keyPrefix,
      identifier: normalizedUserId,
      limit,
      windowSeconds,
      logContext: `profile:avatar:change userId=${normalizedUserId}`,
    });

    try {
      const result = await this.usersRepository.withTransaction(async (tx) => {
        const user = await this.usersService.ensureUserExists(
          normalizedUserId,
          tx,
        );

        const mediaResult = await this.avatarMediaService.useMediaForAvatar({
          userId: user.id,
          newMediaId: normalizedAvatarMediaId,
          previousAvatarMediaId: user.avatarMediaId ?? undefined,
          tx,
        });

        await this.usersRepository.update(
          { id: user.id },
          {
            avatarMediaId: mediaResult.mediaId,
          },
          tx,
        );

        return mediaResult;
      });

      return result;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'UNKNOWN_ERROR';
      this.logger.warn(
        `Change avatar failed for user ${normalizedUserId}: ${errorMessage}`,
      );
      throw new BadRequestException('FAILED');
    }
  }
}
