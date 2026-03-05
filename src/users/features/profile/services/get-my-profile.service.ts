import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { MyProfileInfo } from '../types/my-profile.types';
import { RateLimitService } from 'src/common/services/rate-limit.service';
import { PROFILE_RATE_LIMITS } from '../constants/rate-limit.constants';
import { MediaUrlService } from 'src/media/services/media-url.service';
import { UsersRepository } from 'src/users/repositories/users.repository';

@Injectable()
export class GetMyProfileService {
  private readonly logger = new Logger(GetMyProfileService.name);
  constructor(
    private readonly rateLimitService: RateLimitService,
    private readonly mediaUrlService: MediaUrlService,
    private readonly usersRepository: UsersRepository,
  ) {}

  async getByUserId(userId: string): Promise<MyProfileInfo> {
    const { keyPrefix, limit, windowSeconds } =
      PROFILE_RATE_LIMITS.getMyProfile;

    await this.rateLimitService.enforceRateLimit({
      keyPrefix,
      identifier: userId,
      limit,
      windowSeconds,
      logContext: `profile:get userId=${userId}`,
    });
    try {
      this.logger.log(`Getting profile for user ${userId} started`);
      const user = await this.usersRepository.findByIdWithAvatarMedia(userId);

      if (!user) {
        throw new BadRequestException('USER_NOT_FOUND');
      }

      this.logger.log(`Getting profile for user ${userId} successfully`);

      const avatarUrl = user.avatarMedia
        ? this.mediaUrlService.generateUrl({
            publicId: user.avatarMedia.publicId,
          }).url
        : null;

      return {
        avatarUrl,
        username: user.username,
        name: user.name,
        email: user.email,
        hasPassword: Boolean(user.password),
        status: user.status,
        deletedAt: user.deletedAt,
      };
    } catch (error: unknown) {
      this.logger.error(`Getting profile for user ${userId} failed`, error);
      throw new BadRequestException('FAILED');
    }
  }
}
