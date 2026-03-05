import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { Prisma, User, UserStatus } from '@prisma/client';
import { UserAuthEmailService } from 'src/users/features/credentials/user-auth-email.service';

@Injectable()
export class GoogleUserStatusService {
  private readonly logger = new Logger(GoogleUserStatusService.name);

  constructor(private readonly userAuthEmailService: UserAuthEmailService) {}

  ensureUserActive(user: User): void {
    if (user.status === UserStatus.BANNED) {
      this.logger.warn('Account is banned');
      throw new UnauthorizedException('Account is banned');
    }
  }

  async ensureUserVerified(
    user: User,
    tx: Prisma.TransactionClient,
  ): Promise<User> {
    if (!user.emailVerifiedAt || user.status === UserStatus.PENDING) {
      this.logger.log('mark email verified for user');
      return this.userAuthEmailService.markEmailVerified(user.id, tx);
    }

    return user;
  }
}
