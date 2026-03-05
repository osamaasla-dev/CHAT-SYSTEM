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
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class ChangeProfileAvatarService {
  private readonly logger = new Logger(ChangeProfileAvatarService.name);
  constructor(
    private readonly usersService: UsersService,
    private readonly usersRepository: UsersRepository,
    private readonly avatarMediaService: AvatarMediaService,
    private readonly rateLimitService: RateLimitService,
    private readonly prisma: PrismaService,
  ) {}

  async execute(params: ChangeAvatarParams): Promise<ChangeAvatarResult> {
    this.logger.log(
      `Changing avatar for user ${params.userId} using media ${params.avatarMediaId} started`,
    );

    const { keyPrefix, limit, windowSeconds } =
      PROFILE_RATE_LIMITS.changeAvatar;

    await this.rateLimitService.enforceRateLimit({
      keyPrefix,
      identifier: params.userId,
      limit,
      windowSeconds,
      logContext: `profile:avatar:change userId=${params.userId}`,
    });

    try {
      const result = await this.prisma.$transaction(async (tx) => {
        const user = await this.usersService.ensureUserExists(
          params.userId,
          tx,
        );

        const mediaResult = await this.avatarMediaService.useMediaForAvatar({
          userId: user.id,
          newMediaId: params.avatarMediaId,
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
      this.logger.warn(`Change avatar failed`, error);
      throw new BadRequestException('FAILED');
    }
  }
}
