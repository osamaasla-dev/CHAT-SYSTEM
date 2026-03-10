import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { MailService } from 'src/mail/mail.service';
import { UserStatus } from '@prisma/client';
import { ACCOUNT_RATE_LIMITS } from '../constants/rate-limit.constants';
import { RateLimitService } from 'src/common/services/rate-limit.service';
import { AccountLoggingService } from './account-logging.service';
import { UserAuthEmailService } from 'src/users/features/credentials/user-auth-email.service';
import { UserAuthAccountService } from 'src/users/features/credentials/user-auth-account.service';

@Injectable()
export class SignupService {
  private readonly logger = new Logger(SignupService.name);

  constructor(
    private readonly userAuthEmailService: UserAuthEmailService,
    private readonly userAuthAccountService: UserAuthAccountService,
    private readonly mailService: MailService,
    private readonly rateLimitService: RateLimitService,
    private readonly accountLoggingService: AccountLoggingService,
  ) {}

  async execute(params: { name: string; email: string; password: string }) {
    const normalizedName = params.name.trim();
    const normalizedEmail = params.email.trim().toLowerCase();
    const { password } = params;

    if (!normalizedName || !normalizedEmail) {
      throw new BadRequestException('INVALID_INPUT');
    }

    await this.accountLoggingService.signupStarted(
      normalizedEmail,
      normalizedName,
    );

    const { limit, windowSeconds, keyPrefix } = ACCOUNT_RATE_LIMITS.SIGNUP;
    await this.rateLimitService.enforceRateLimit({
      keyPrefix,
      identifier: normalizedEmail,
      limit,
      windowSeconds,
      logContext: `email=${normalizedEmail}`,
    });

    this.logger.log(`Signup flow started for email=${normalizedEmail}`);
    const [existingUser, pendingEmailUser] = await Promise.all([
      this.userAuthEmailService.findByEmail(normalizedEmail),
      this.userAuthEmailService.findByPendingEmail(normalizedEmail),
    ]);

    if (pendingEmailUser) {
      this.logger.warn(
        'Email is pending verification on another account',
        normalizedEmail,
      );
      await this.accountLoggingService.signupFailed(
        normalizedEmail,
        'EMAIL_EXISTS',
      );
      throw new BadRequestException('EMAIL_EXISTS');
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    if (existingUser) {
      if (existingUser.status !== UserStatus.PENDING) {
        this.logger.warn('User already exists', normalizedEmail);
        await this.accountLoggingService.signupFailed(
          normalizedEmail,
          'USER_ALREADY_EXISTS',
        );
        throw new BadRequestException('EMAIL_EXISTS');
      }

      const { digest, expiresAt } =
        await this.mailService.sendVerificationEmail({
          to: normalizedEmail,
          userName: normalizedName,
        });

      const refreshedUser =
        await this.userAuthAccountService.refreshPendingUser({
          userId: existingUser.id,
          name: normalizedName,
          hashedPassword,
          verificationDigest: digest,
          verificationExpiresAt: expiresAt,
        });

      await this.accountLoggingService.verificationEmailSent(
        refreshedUser.email,
        refreshedUser.id,
      );

      this.logger.log(
        'Pending signup refreshed and verification resent',
        refreshedUser.id,
      );

      return {
        id: refreshedUser.id,
        email: refreshedUser.email,
        name: refreshedUser.name,
        role: refreshedUser.role,
      };
    }

    const username =
      await this.userAuthAccountService.generateUniqueUsername(normalizedName);

    const { digest, expiresAt } = await this.mailService.sendVerificationEmail({
      to: normalizedEmail,
      userName: normalizedName,
    });

    const user = await this.userAuthAccountService.createUser({
      name: normalizedName,
      username,
      email: normalizedEmail,
      password: hashedPassword,
      status: UserStatus.PENDING,
      emailVerificationToken: digest,
      emailVerificationExpiresAt: expiresAt,
      emailVerifiedAt: null,
    });

    await this.accountLoggingService.signupCompleted(
      user.id,
      user.email,
      user.name,
    );
    await this.accountLoggingService.verificationEmailSent(user.email, user.id);

    this.logger.log('User created', user.id);
    this.logger.log('Verification email sent', user.id);

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    };
  }
}
