import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { UsersService } from 'src/users/users.service';
import { EmailLoggingService } from './email-logging.service';
import { EMAIL_RATE_LIMITS } from '../constants/rate-limit.constants';
import { RateLimitService } from 'src/common/services/rate-limit.service';
import { MailService } from 'src/mail/mail.service';
import { UserAuthEmailService } from 'src/users/features/credentials/user-auth-email.service';
@Injectable()
export class ChangeEmailService {
  private readonly logger = new Logger(ChangeEmailService.name);
  constructor(
    private readonly usersService: UsersService,
    private readonly userAuthEmailService: UserAuthEmailService,
    private readonly emailLoggingService: EmailLoggingService,
    private readonly rateLimitService: RateLimitService,
    private readonly mailService: MailService,
  ) {}

  async execute(params: { userId: string; newEmail: string }) {
    const userId = params.userId.trim();
    const normalizedEmail = params.newEmail.trim().toLowerCase();

    if (!userId || !normalizedEmail) {
      this.logger.warn('New email is required');
      await this.emailLoggingService.emailChangeFailed(
        userId,
        normalizedEmail,
        'NEW_EMAIL_REQUIRED',
      );
      throw new BadRequestException('EMAIL_REQUIRED');
    }
    const user = await this.usersService.findById(userId);
    if (!user) {
      this.logger.warn('User not found');
      await this.emailLoggingService.emailChangeFailed(
        userId,
        normalizedEmail,
        'USER_NOT_FOUND',
      );
      throw new BadRequestException('USER_NOT_FOUND');
    }
    this.logger.log('Change email started');

    if (user.email === normalizedEmail) {
      await this.emailLoggingService.emailChangeFailed(
        userId,
        normalizedEmail,
        'EMAIL_SAME_AS_CURRENT',
      );
      throw new BadRequestException('EMAIL_SAME');
    }

    const existingUser = await this.usersService.findByEmail(normalizedEmail);
    if (existingUser) {
      this.logger.warn('Email already in use');
      await this.emailLoggingService.emailChangeFailed(
        userId,
        normalizedEmail,
        'EMAIL_ALREADY_IN_USE',
      );
      throw new BadRequestException('EMAIL_USED');
    }

    const pendingEmailOwner =
      await this.usersService.findByPendingEmail(normalizedEmail);
    if (pendingEmailOwner && pendingEmailOwner?.id !== userId) {
      this.logger.warn('Email already pending verification');
      await this.emailLoggingService.emailChangeFailed(
        userId,
        normalizedEmail,
        'EMAIL_ALREADY_PENDING_FOR_ANOTHER_USER',
      );
      throw new BadRequestException('EMAIL_USED');
    }

    const { limit, windowSeconds, keyPrefix } = EMAIL_RATE_LIMITS.CHANGE_EMAIL;

    await this.rateLimitService.enforceRateLimit({
      keyPrefix,
      identifier: userId,
      limit,
      windowSeconds,
      logContext: `userId=${user.id} newEmail=${normalizedEmail}`,
    });

    try {
      const { digest, expiresAt } =
        await this.mailService.sendVerificationEmail({
          to: normalizedEmail,
          userName: user.name,
        });

      await this.userAuthEmailService.changeEmail(user.id, {
        pendingEmail: normalizedEmail,
        verificationDigest: digest,
        verificationExpiresAt: expiresAt,
      });

      await this.emailLoggingService.emailChangeRequested(
        userId,
        normalizedEmail,
      );
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'EMAIL_CHANGE_FAILED';
      await this.emailLoggingService.emailChangeFailed(
        user.id,
        normalizedEmail,
        errorMessage,
      );
      throw new BadRequestException('FAILED');
    }
  }
}
