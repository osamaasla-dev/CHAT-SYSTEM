import { MessageContentType, type Message, type Prisma } from '@prisma/client';
import { BadRequestException } from '@nestjs/common';
import { CreateMessageIdempotencyService } from 'src/messages/services/create-message/create-message-idempotency.service';
import { MessageReceiptVisibilityService } from 'src/messages/services/shared/message-receipt-visibility.service';
import { GetChatMessagesPresentationService } from 'src/messages/services/get-chat-messages/get-chat-messages-presentation.service';
import { MessageReactionPresentationService } from 'src/messages/services/reactions/message-reaction-presentation.service';
import type {
  ChatMessageWithReceiptsRow,
  MessageRepository,
} from 'src/messages/repositories/message.repository';
import type { PrivacyService } from 'src/settings/features/privacy/privacy.service';

const buildMessageRow = (params: {
  messageId: string;
  chatId: string;
  senderId: string;
  recipientId: string;
  createdAt: Date;
  recipientDeliveredAt: Date | null;
  recipientSeenAt: Date | null;
}): ChatMessageWithReceiptsRow =>
  ({
    id: params.messageId,
    chatId: params.chatId,
    senderId: params.senderId,
    clientMessageId: 'client-1',
    content: 'hello',
    contentType: MessageContentType.TEXT,
    metadata: {} as Prisma.JsonValue,
    createdAt: params.createdAt,
    editedAt: null,
    deletedAt: null,
    receipts: [
      {
        userId: params.senderId,
        deliveredAt: null,
        seenAt: null,
      },
      {
        userId: params.recipientId,
        deliveredAt: params.recipientDeliveredAt,
        seenAt: params.recipientSeenAt,
      },
    ],
    reactions: [],
  }) as ChatMessageWithReceiptsRow;

describe('CreateMessageIdempotencyService', () => {
  const senderId = 'user-sender';
  const recipientId = 'user-recipient';
  const chatId = 'chat-1';

  const findBySenderChatAndClientMessageId = jest.fn<
    Promise<Message | null>,
    [string, string, string, Prisma.TransactionClient?]
  >();

  const findByIdWithReceipts = jest.fn<
    Promise<ChatMessageWithReceiptsRow | null>,
    [string, Prisma.TransactionClient?]
  >();

  const messageRepository: Pick<
    MessageRepository,
    'findBySenderChatAndClientMessageId' | 'findByIdWithReceipts'
  > = {
    findBySenderChatAndClientMessageId,
    findByIdWithReceipts,
  };

  const privacyServiceMock = {
    ensureSettingsForUser: jest.fn(),
    ensureSettingsForUsers: jest.fn(),
  } as unknown as PrivacyService;

  const messageReceiptVisibilityService = new MessageReceiptVisibilityService(
    privacyServiceMock,
  );

  const messageReactionPresentationService =
    new MessageReactionPresentationService();
  const getChatMessagesPresentationService =
    new GetChatMessagesPresentationService(messageReactionPresentationService);

  const service = new CreateMessageIdempotencyService(
    messageRepository as MessageRepository,
    messageReceiptVisibilityService,
    getChatMessagesPresentationService,
  );

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns null when no existing message is found', async () => {
    findBySenderChatAndClientMessageId.mockResolvedValue(null);

    const result = await service.resolveSenderReplay({
      chatId,
      senderId,
      recipientIds: [recipientId],
      clientMessageId: 'client-1',
    });

    expect(result).toBeNull();
    expect(findByIdWithReceipts).not.toHaveBeenCalled();
  });

  it('throws when existing message cannot be loaded with receipts', async () => {
    const messageRecord = { id: 'msg-1' } as Message;
    findBySenderChatAndClientMessageId.mockResolvedValue(messageRecord);
    findByIdWithReceipts.mockResolvedValue(null);

    await expect(
      service.resolveSenderReplay({
        chatId,
        senderId,
        recipientIds: [recipientId],
        clientMessageId: 'client-1',
      }),
    ).rejects.toThrow(new BadRequestException('MESSAGE_NOT_FOUND'));
  });

  it('returns blue ticks when sender and recipient allow read receipts', async () => {
    const createdAt = new Date('2024-01-02T00:00:00.000Z');
    const messageRow = buildMessageRow({
      messageId: 'msg-1',
      chatId,
      senderId,
      recipientId,
      createdAt,
      recipientDeliveredAt: createdAt,
      recipientSeenAt: createdAt,
    });

    findBySenderChatAndClientMessageId.mockResolvedValue(
      messageRow as unknown as Message,
    );
    findByIdWithReceipts.mockResolvedValue(messageRow);

    jest
      .spyOn(messageReceiptVisibilityService, 'getReadReceiptsPolicies')
      .mockResolvedValue(
        new Map([
          [
            senderId,
            {
              readReceiptsVisibility: true,
              readReceiptsVisibilityUpdatedAt: null,
            },
          ],
          [
            recipientId,
            {
              readReceiptsVisibility: true,
              readReceiptsVisibilityUpdatedAt: null,
            },
          ],
        ]),
      );

    const result = await service.resolveSenderReplay({
      chatId,
      senderId,
      recipientIds: [recipientId],
      clientMessageId: 'client-1',
    });

    expect(result).not.toBeNull();
    if (!result) return;
    expect(result.isOwn).toBe(true);
    expect(result.ticks.visibleTicks).toBe(2);
    expect(result.ticks.isBlue).toBe(true);
  });

  it('returns gray ticks when policies disallow read receipts', async () => {
    const createdAt = new Date('2024-01-02T00:00:00.000Z');
    const messageRow = buildMessageRow({
      messageId: 'msg-2',
      chatId,
      senderId,
      recipientId,
      createdAt,
      recipientDeliveredAt: createdAt,
      recipientSeenAt: createdAt,
    });

    findBySenderChatAndClientMessageId.mockResolvedValue(
      messageRow as unknown as Message,
    );
    findByIdWithReceipts.mockResolvedValue(messageRow);

    jest
      .spyOn(messageReceiptVisibilityService, 'getReadReceiptsPolicies')
      .mockResolvedValue(
        new Map([
          [
            senderId,
            {
              readReceiptsVisibility: false,
              readReceiptsVisibilityUpdatedAt: new Date(
                '2024-01-01T00:00:00.000Z',
              ),
            },
          ],
          [
            recipientId,
            {
              readReceiptsVisibility: true,
              readReceiptsVisibilityUpdatedAt: null,
            },
          ],
        ]),
      );

    const result = await service.resolveSenderReplay({
      chatId,
      senderId,
      recipientIds: [recipientId],
      clientMessageId: 'client-1',
    });

    expect(result).not.toBeNull();
    if (!result) return;
    expect(result.ticks.visibleTicks).toBe(2);
    expect(result.ticks.isBlue).toBe(false);
  });

  it('returns a single tick when not delivered to all recipients', async () => {
    const createdAt = new Date('2024-01-02T00:00:00.000Z');
    const messageRow = buildMessageRow({
      messageId: 'msg-3',
      chatId,
      senderId,
      recipientId,
      createdAt,
      recipientDeliveredAt: null,
      recipientSeenAt: null,
    });

    findBySenderChatAndClientMessageId.mockResolvedValue(
      messageRow as unknown as Message,
    );
    findByIdWithReceipts.mockResolvedValue(messageRow);

    jest
      .spyOn(messageReceiptVisibilityService, 'getReadReceiptsPolicies')
      .mockResolvedValue(
        new Map([
          [
            senderId,
            {
              readReceiptsVisibility: true,
              readReceiptsVisibilityUpdatedAt: null,
            },
          ],
          [
            recipientId,
            {
              readReceiptsVisibility: true,
              readReceiptsVisibilityUpdatedAt: null,
            },
          ],
        ]),
      );

    const result = await service.resolveSenderReplay({
      chatId,
      senderId,
      recipientIds: [recipientId],
      clientMessageId: 'client-1',
    });

    expect(result).not.toBeNull();
    if (!result) return;
    expect(result.ticks.visibleTicks).toBe(1);
    expect(result.ticks.isBlue).toBe(false);
  });
});
