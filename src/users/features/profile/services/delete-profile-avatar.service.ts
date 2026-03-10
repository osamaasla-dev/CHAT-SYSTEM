import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { UsersService } from 'src/users/users.service';
import { UsersRepository } from 'src/users/repositories/users.repository';
import { MediaDeleteService } from 'src/media/services/media-delete.service';
import { RateLimitService } from 'src/common/services/rate-limit.service';
import { PROFILE_RATE_LIMITS } from '../constants/rate-limit.constants';

@Injectable()
export class DeleteProfileAvatarService {
  private readonly logger = new Logger(DeleteProfileAvatarService.name);

  constructor(
    private readonly usersService: UsersService,
    private readonly usersRepository: UsersRepository,
    private readonly mediaDeleteService: MediaDeleteService,
    private readonly rateLimitService: RateLimitService,
  ) {}

  async execute(userId: string): Promise<void> {
    const normalizedUserId = userId.trim();
    if (!normalizedUserId) {
      throw new BadRequestException('INVALID_USER_ID');
    }

    this.logger.log(`Deleting avatar for user ${normalizedUserId} started`);

    const { keyPrefix, limit, windowSeconds } =
      PROFILE_RATE_LIMITS.deleteAvatar;

    await this.rateLimitService.enforceRateLimit({
      keyPrefix,
      identifier: normalizedUserId,
      limit,
      windowSeconds,
      logContext: `profile:avatar:delete userId=${normalizedUserId}`,
    });

    const user = await this.usersService.ensureUserExists(normalizedUserId);

    const avatarMediaId = user.avatarMediaId;
    if (!avatarMediaId) {
      this.logger.warn(`User ${normalizedUserId} has no avatar to delete`);
      throw new BadRequestException('AVATAR_NOT_SET');
    }

    try {
      await this.usersRepository.withTransaction(async (tx) => {
        await this.mediaDeleteService.execute({
          mediaId: avatarMediaId,
          tx,
        });

        await this.usersRepository.update(
          { id: normalizedUserId },
          {
            avatarMediaId: null,
          },
          tx,
        );
      });

      this.logger.log(`Avatar deleted for user ${normalizedUserId}`);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'UNKNOWN_ERROR';
      this.logger.error(
        `Failed deleting avatar for user ${normalizedUserId}: ${errorMessage}`,
      );
      throw new BadRequestException('FAILED');
    }
  }
}
