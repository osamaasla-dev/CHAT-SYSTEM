import type { PrivacyService } from 'src/settings/features/privacy/privacy.service';
import {
  MessageReceiptVisibilityService,
  type ReadReceiptsPolicy,
} from 'src/messages/services/shared/message-receipt-visibility.service';

const buildPolicy = (
  readReceiptsVisibility: boolean,
  readReceiptsVisibilityUpdatedAt: Date | null,
): ReadReceiptsPolicy => ({
  readReceiptsVisibility,
  readReceiptsVisibilityUpdatedAt,
});

describe('MessageReceiptVisibilityService', () => {
  let service: MessageReceiptVisibilityService;

  beforeEach(() => {
    const privacyServiceMock = {
      ensureSettingsForUser: jest.fn(),
      ensureSettingsForUsers: jest.fn(),
    } as unknown as PrivacyService;

    service = new MessageReceiptVisibilityService(privacyServiceMock);
  });

  describe('canUserShareReadReceiptsForMessage', () => {
    it('returns true when read receipts are enabled', () => {
      const policy = buildPolicy(true, null);
      const messageCreatedAt = new Date('2024-01-01T00:00:00.000Z');

      expect(
        service.canUserShareReadReceiptsForMessage(policy, messageCreatedAt),
      ).toBe(true);
    });

    it('returns false when read receipts are disabled with no timeline', () => {
      const policy = buildPolicy(false, null);
      const messageCreatedAt = new Date('2024-01-01T00:00:00.000Z');

      expect(
        service.canUserShareReadReceiptsForMessage(policy, messageCreatedAt),
      ).toBe(false);
    });

    it('returns true for messages before the disable timestamp', () => {
      const updatedAt = new Date('2024-02-01T00:00:00.000Z');
      const policy = buildPolicy(false, updatedAt);
      const messageCreatedAt = new Date('2024-01-31T23:59:59.000Z');

      expect(
        service.canUserShareReadReceiptsForMessage(policy, messageCreatedAt),
      ).toBe(true);
    });

    it('returns false for messages at or after the disable timestamp', () => {
      const updatedAt = new Date('2024-02-01T00:00:00.000Z');
      const policy = buildPolicy(false, updatedAt);

      const messageAtCutoff = new Date('2024-02-01T00:00:00.000Z');
      const messageAfterCutoff = new Date('2024-02-01T00:00:01.000Z');

      expect(
        service.canUserShareReadReceiptsForMessage(policy, messageAtCutoff),
      ).toBe(false);
      expect(
        service.canUserShareReadReceiptsForMessage(policy, messageAfterCutoff),
      ).toBe(false);
    });
  });

  describe('canShowAdvancedTicksForMessageBetweenPolicies', () => {
    it('requires both sender and recipient policies to allow sharing', () => {
      const messageCreatedAt = new Date('2024-03-10T10:00:00.000Z');

      const senderPolicy = buildPolicy(
        false,
        new Date('2024-03-11T00:00:00.000Z'),
      );
      const recipientPolicy = buildPolicy(
        false,
        new Date('2024-03-09T00:00:00.000Z'),
      );

      expect(
        service.canShowAdvancedTicksForMessageBetweenPolicies(
          senderPolicy,
          recipientPolicy,
          messageCreatedAt,
        ),
      ).toBe(false);

      const recipientPolicyAllowed = buildPolicy(
        false,
        new Date('2024-03-12T00:00:00.000Z'),
      );

      expect(
        service.canShowAdvancedTicksForMessageBetweenPolicies(
          senderPolicy,
          recipientPolicyAllowed,
          messageCreatedAt,
        ),
      ).toBe(true);
    });
  });
});
