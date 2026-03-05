import { Injectable, Logger } from '@nestjs/common';
import { AuthProviderType, Prisma } from '@prisma/client';
import type { GoogleUserInfo } from 'src/auth/providers/google/types/google.types';
import { AuthProviderRepository } from '../repository/auth-provider.repository';

@Injectable()
export class GoogleProviderRecordService {
  private readonly logger = new Logger(GoogleProviderRecordService.name);

  constructor(
    private readonly authProviderRepository: AuthProviderRepository,
  ) {}

  async touchProviderRecord(
    profile: GoogleUserInfo,
    tx: Prisma.TransactionClient,
  ): Promise<void> {
    this.logger.log('update google provider timestamp');
    await this.authProviderRepository.update(
      {
        provider_providerId: {
          provider: AuthProviderType.GOOGLE,
          providerId: profile.sub,
        },
      },
      {
        updatedAt: new Date(),
      },
      tx,
    );
  }

  async createProviderRecord(
    userId: string,
    profile: GoogleUserInfo,
    tx: Prisma.TransactionClient,
  ): Promise<void> {
    this.logger.log('create google provider record');
    await this.authProviderRepository.create(
      {
        provider: AuthProviderType.GOOGLE,
        providerId: profile.sub,
        userId,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      tx,
    );
  }
}
