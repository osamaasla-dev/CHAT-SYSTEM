import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { UsersRepository } from 'src/users/repositories/users.repository';
import { UsersService } from 'src/users/users.service';
import { RateLimitService } from 'src/common/services/rate-limit.service';
import { PROFILE_RATE_LIMITS } from '../constants/rate-limit.constants';

@Injectable()
export class ChangeProfileNameService {
  private readonly logger = new Logger(ChangeProfileNameService.name);
  constructor(
    private readonly usersService: UsersService,
    private readonly usersRepository: UsersRepository,
    private readonly rateLimitService: RateLimitService,
  ) {}

  async execute(userId: string, name: string): Promise<void> {
    const normalizedUserId = userId.trim();
    const normalizedName = name.trim();

    if (!normalizedUserId) {
      throw new BadRequestException('INVALID_USER_ID');
    }

    if (!normalizedName) {
      throw new BadRequestException('INVALID_NAME');
    }

    const { keyPrefix, limit, windowSeconds } = PROFILE_RATE_LIMITS.changeName;

    await this.rateLimitService.enforceRateLimit({
      keyPrefix,
      identifier: normalizedUserId,
      limit,
      windowSeconds,
      logContext: `profile:name:change userId=${normalizedUserId}`,
    });

    try {
      this.logger.log(`Changing name for user ${normalizedUserId} started`);
      const user = await this.usersService.ensureUserExists(normalizedUserId);

      if (user.name === normalizedName) {
        return;
      }
      await this.usersRepository.update(
        { id: normalizedUserId },
        {
          name: normalizedName,
        },
      );
      this.logger.log(
        `Changing name for user ${normalizedUserId} successfully`,
      );
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'UNKNOWN_ERROR';
      this.logger.error(
        `Changing name for user ${normalizedUserId} failed: ${errorMessage}`,
      );
      throw new BadRequestException('FAILED');
    }
  }
}
