import type { Prisma } from '@prisma/client';
import { PrivacyService } from 'src/settings/features/privacy/privacy.service';
export type ReadReceiptsPolicy = {
    readReceiptsVisibility: boolean;
    readReceiptsVisibilityUpdatedAt: Date | null;
};
export declare class MessageReceiptVisibilityService {
    private readonly privacyService;
    constructor(privacyService: PrivacyService);
    getReadReceiptsPolicy(userId: string, tx?: Prisma.TransactionClient): Promise<ReadReceiptsPolicy>;
    getReadReceiptsPolicies(userIds: string[], tx?: Prisma.TransactionClient): Promise<Map<string, ReadReceiptsPolicy>>;
    canUserShareReadReceiptsForMessage(policy: ReadReceiptsPolicy, messageCreatedAt: Date): boolean;
    canShowAdvancedTicksForMessageBetweenPolicies(senderPolicy: ReadReceiptsPolicy, recipientPolicy: ReadReceiptsPolicy, messageCreatedAt: Date): boolean;
    canShowAdvancedTicksBetweenUsers(senderId: string, recipientId: string, tx?: Prisma.TransactionClient): Promise<boolean>;
    canShowAdvancedTicksForRecipients(senderId: string, recipientIds: string[], tx?: Prisma.TransactionClient): Promise<boolean>;
}
