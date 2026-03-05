import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { UsersService } from 'src/users/users.service';
import { AuthProviderType, Prisma, User } from '@prisma/client';
import type { GoogleUserInfo } from 'src/auth/providers/google/types/google.types';
import { UserAuthEmailService } from 'src/users/features/credentials/user-auth-email.service';
import { UserAuthAccountService } from 'src/users/features/credentials/user-auth-account.service';
import { GoogleUserStatusService } from './google-user-status.service';
import { GoogleProviderRecordService } from './google-provider-record.service';
import { GoogleUserCreationService } from './google-user-creation.service';
import { AuthProviderRepository } from '../repository/auth-provider.repository';

@Injectable()
export class GoogleUserResolverService {
  private readonly logger = new Logger(GoogleUserResolverService.name);

  constructor(
    private readonly authProviderRepository: AuthProviderRepository,
    private readonly usersService: UsersService,
    private readonly userAuthEmailService: UserAuthEmailService,
    private readonly userAuthAccountService: UserAuthAccountService,
    private readonly googleUserStatusService: GoogleUserStatusService,
    private readonly googleProviderRecordService: GoogleProviderRecordService,
    private readonly googleUserCreationService: GoogleUserCreationService,
  ) {}

  async resolveUser(
    profile: GoogleUserInfo,
    tx: Prisma.TransactionClient,
  ): Promise<User> {
    this.logger.log('provider lookup: start');
    const existingProvider = await this.authProviderRepository.findByProvider(
      AuthProviderType.GOOGLE,
      profile.sub,
      tx,
    );

    if (existingProvider) {
      this.logger.log('provider found, loading linked user');
      const linkedUser = await this.usersService.findById(
        existingProvider.userId,
        tx,
      );

      if (!linkedUser) {
        this.logger.error('Google provider linked user not found', {
          providerId: existingProvider.providerId,
        });
        throw new UnauthorizedException('Linked account not found');
      }

      this.googleUserStatusService.ensureUserActive(linkedUser);
      const ensuredUser = await this.googleUserStatusService.ensureUserVerified(
        linkedUser,
        tx,
      );
      await this.googleProviderRecordService.touchProviderRecord(profile, tx);
      await this.userAuthAccountService.updateLastLoginAt(ensuredUser.id);
      return ensuredUser;
    }

    this.logger.log('provider not found, resolving by email');
    const existingUser = await this.userAuthEmailService.findByEmail(
      profile.email,
      tx,
    );

    if (existingUser) {
      this.googleUserStatusService.ensureUserActive(existingUser);
      const ensuredUser = await this.googleUserStatusService.ensureUserVerified(
        existingUser,
        tx,
      );
      await this.googleProviderRecordService.createProviderRecord(
        ensuredUser.id,
        profile,
        tx,
      );
      await this.userAuthAccountService.updateLastLoginAt(ensuredUser.id);
      return ensuredUser;
    }

    this.logger.log('no user found by email, creating new user');
    const newUser =
      await this.googleUserCreationService.createUserFromGoogleProfile(
        profile,
        tx,
      );
    await this.googleProviderRecordService.createProviderRecord(
      newUser.id,
      profile,
      tx,
    );
    await this.userAuthAccountService.updateLastLoginAt(newUser.id);
    return newUser;
  }
}
