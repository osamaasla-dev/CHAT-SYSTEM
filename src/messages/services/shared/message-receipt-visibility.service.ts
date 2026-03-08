import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { PrivacyService } from 'src/settings/features/privacy/privacy.service';

export type ReadReceiptsPolicy = {
  readReceiptsVisibility: boolean;
  readReceiptsVisibilityUpdatedAt: Date | null;
};

@Injectable()
export class MessageReceiptVisibilityService {
  constructor(private readonly privacyService: PrivacyService) {}

  async getReadReceiptsPolicy(
    userId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<ReadReceiptsPolicy> {
    const settings = await this.privacyService.ensureSettingsForUser(
      userId,
      tx,
    );

    return {
      readReceiptsVisibility: settings.readReceiptsVisibility,
      readReceiptsVisibilityUpdatedAt: settings.readReceiptsVisibilityUpdatedAt,
    };
  }

  async getReadReceiptsPolicies(
    userIds: string[],
    tx?: Prisma.TransactionClient,
  ): Promise<Map<string, ReadReceiptsPolicy>> {
    const settingsByUserId = await this.privacyService.ensureSettingsForUsers(
      userIds,
      tx,
    );

    return new Map(
      [...settingsByUserId.entries()].map(([userId, settings]) => [
        userId,
        {
          readReceiptsVisibility: settings.readReceiptsVisibility,
          readReceiptsVisibilityUpdatedAt:
            settings.readReceiptsVisibilityUpdatedAt,
        },
      ]),
    );
  }

  canUserShareReadReceiptsForMessage(
    policy: ReadReceiptsPolicy,
    messageCreatedAt: Date,
  ): boolean {
    if (policy.readReceiptsVisibility) {
      return true;
    }

    if (!policy.readReceiptsVisibilityUpdatedAt) {
      return false;
    }

    return messageCreatedAt < policy.readReceiptsVisibilityUpdatedAt;
  }

  canShowAdvancedTicksForMessageBetweenPolicies(
    senderPolicy: ReadReceiptsPolicy,
    recipientPolicy: ReadReceiptsPolicy,
    messageCreatedAt: Date,
  ): boolean {
    return (
      this.canUserShareReadReceiptsForMessage(senderPolicy, messageCreatedAt) &&
      this.canUserShareReadReceiptsForMessage(recipientPolicy, messageCreatedAt)
    );
  }

  async canShowAdvancedTicksBetweenUsers(
    senderId: string,
    recipientId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<boolean> {
    const [senderPolicy, recipientPolicy] = await Promise.all([
      this.getReadReceiptsPolicy(senderId, tx),
      this.getReadReceiptsPolicy(recipientId, tx),
    ]);

    return (
      senderPolicy.readReceiptsVisibility &&
      recipientPolicy.readReceiptsVisibility
    );
  }

  async canShowAdvancedTicksForRecipients(
    senderId: string,
    recipientIds: string[],
    tx?: Prisma.TransactionClient,
  ): Promise<boolean> {
    if (recipientIds.length === 0) {
      return false;
    }

    const [senderPolicy, recipientPolicies] = await Promise.all([
      this.getReadReceiptsPolicy(senderId, tx),
      Promise.all(
        recipientIds.map((recipientId) =>
          this.getReadReceiptsPolicy(recipientId, tx),
        ),
      ),
    ]);

    return (
      senderPolicy.readReceiptsVisibility &&
      recipientPolicies.every((policy) => policy.readReceiptsVisibility)
    );
  }
}
