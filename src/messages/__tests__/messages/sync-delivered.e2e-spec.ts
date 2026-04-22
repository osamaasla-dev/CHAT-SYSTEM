import { SyncDeliveredMessagesService } from 'src/messages/services/sync-delivered-messages/sync-delivered-messages.service';
import {
  createMessagesTestContext,
  createUser,
  loginAndVerifyMfa,
  openPrivateChat,
  createMessage,
  type TestAgent,
  type MessagesTestContext,
} from '../utils';

describe('Message Sync Delivered (e2e)', () => {
  let ctx: MessagesTestContext;
  let syncDeliveredService: SyncDeliveredMessagesService;

  const syncDelivered = (userId: string) =>
    syncDeliveredService.execute(userId);

  const markSeen = async (agent: TestAgent, chatId: string) => {
    await agent.post(`/messages/${chatId}/seen`).expect(201);
  };

  beforeAll(async () => {
    ctx = await createMessagesTestContext();
    syncDeliveredService = ctx.app.get(SyncDeliveredMessagesService);
  });

  afterEach(() => {
    ctx.cleanup();
  });

  afterAll(async () => {
    await ctx.close();
  });

  it('syncs pending deliveries and updates receipts', async () => {
    const userA = await createUser(ctx.prismaService);
    const userB = await createUser(ctx.prismaService);

    const agentA = await loginAndVerifyMfa(ctx.app, userA, ctx.getLastMfaCode);
    await loginAndVerifyMfa(ctx.app, userB, ctx.getLastMfaCode);

    const chat = await openPrivateChat(agentA, userB.id);
    const msg1 = await createMessage({
      agent: agentA,
      chatId: chat.id,
      content: 'first',
    });
    const msg2 = await createMessage({
      agent: agentA,
      chatId: chat.id,
      content: 'second',
    });

    const result = await syncDelivered(userB.id);
    expect(result.updatedCount).toBe(2);
    expect(result.messageIds).toEqual(
      expect.arrayContaining([msg1.id, msg2.id]),
    );

    const receipts = await ctx.prismaService.messageReceipt.findMany({
      where: {
        userId: userB.id,
        messageId: {
          in: [msg1.id, msg2.id],
        },
      },
    });
    expect(receipts).toHaveLength(2);
    for (const receipt of receipts) {
      expect(receipt.deliveredAt).not.toBeNull();
      expect(receipt.seenAt).toBeNull();
    }
  });

  it('is idempotent when there are no pending deliveries', async () => {
    const userA = await createUser(ctx.prismaService);
    const userB = await createUser(ctx.prismaService);

    const agentA = await loginAndVerifyMfa(ctx.app, userA, ctx.getLastMfaCode);
    await loginAndVerifyMfa(ctx.app, userB, ctx.getLastMfaCode);

    const chat = await openPrivateChat(agentA, userB.id);
    await createMessage({
      agent: agentA,
      chatId: chat.id,
      content: 'hello',
    });

    await syncDelivered(userB.id);

    const second = await syncDelivered(userB.id);
    expect(second.updatedCount).toBe(0);
    expect(second.messageIds).toHaveLength(0);
  });

  it('does not update deliveries for sender messages', async () => {
    const userA = await createUser(ctx.prismaService);
    const userB = await createUser(ctx.prismaService);

    const agentA = await loginAndVerifyMfa(ctx.app, userA, ctx.getLastMfaCode);
    await loginAndVerifyMfa(ctx.app, userB, ctx.getLastMfaCode);

    const chat = await openPrivateChat(agentA, userB.id);
    const message = await createMessage({
      agent: agentA,
      chatId: chat.id,
      content: 'sender message',
    });

    const result = await syncDelivered(userA.id);
    expect(result.updatedCount).toBe(0);
    expect(result.messageIds).toHaveLength(0);

    const senderReceipt = await ctx.prismaService.messageReceipt.findUnique({
      where: {
        messageId_userId: {
          messageId: message.id,
          userId: userA.id,
        },
      },
    });
    expect(senderReceipt).not.toBeNull();
    expect(senderReceipt?.deliveredAt).toBeNull();
  });

  it('ignores messages that are already seen', async () => {
    const userA = await createUser(ctx.prismaService);
    const userB = await createUser(ctx.prismaService);

    const agentA = await loginAndVerifyMfa(ctx.app, userA, ctx.getLastMfaCode);
    const agentB = await loginAndVerifyMfa(ctx.app, userB, ctx.getLastMfaCode);

    const chat = await openPrivateChat(agentA, userB.id);
    await createMessage({
      agent: agentA,
      chatId: chat.id,
      content: 'seen message',
    });

    await markSeen(agentB, chat.id);

    const result = await syncDelivered(userB.id);
    expect(result.updatedCount).toBe(0);
    expect(result.messageIds).toHaveLength(0);
  });

  it('returns zero updates for empty chats', async () => {
    const userA = await createUser(ctx.prismaService);
    const userB = await createUser(ctx.prismaService);

    const agentA = await loginAndVerifyMfa(ctx.app, userA, ctx.getLastMfaCode);
    await loginAndVerifyMfa(ctx.app, userB, ctx.getLastMfaCode);

    const chat = await openPrivateChat(agentA, userB.id);

    const result = await syncDelivered(userB.id);
    expect(result.updatedCount).toBe(0);
    expect(result.messageIds).toHaveLength(0);

    const receipts = await ctx.prismaService.messageReceipt.findMany({
      where: {
        message: {
          chatId: chat.id,
        },
      },
    });
    expect(receipts).toHaveLength(0);
  });

  it('is safe under concurrent sync requests', async () => {
    const userA = await createUser(ctx.prismaService);
    const userB = await createUser(ctx.prismaService);

    const agentA = await loginAndVerifyMfa(ctx.app, userA, ctx.getLastMfaCode);
    await loginAndVerifyMfa(ctx.app, userB, ctx.getLastMfaCode);

    const chat = await openPrivateChat(agentA, userB.id);

    const messageCount = 10;
    const messageIds: string[] = [];
    for (let i = 0; i < messageCount; i += 1) {
      const msg = await createMessage({
        agent: agentA,
        chatId: chat.id,
        content: `msg ${i}`,
      });
      messageIds.push(msg.id);
    }

    const results = await Promise.all([
      syncDelivered(userB.id),
      syncDelivered(userB.id),
      syncDelivered(userB.id),
    ]);

    const totalUpdated = results.reduce(
      (sum, current) => sum + current.updatedCount,
      0,
    );
    expect(totalUpdated).toBeLessThanOrEqual(messageCount);

    const receipts = await ctx.prismaService.messageReceipt.findMany({
      where: {
        userId: userB.id,
        messageId: {
          in: messageIds,
        },
      },
    });
    expect(receipts).toHaveLength(messageCount);
    for (const receipt of receipts) {
      expect(receipt.deliveredAt).not.toBeNull();
    }
  });

  it('marks large batches of messages as delivered', async () => {
    const userA = await createUser(ctx.prismaService);
    const userB = await createUser(ctx.prismaService);

    const agentA = await loginAndVerifyMfa(ctx.app, userA, ctx.getLastMfaCode);
    await loginAndVerifyMfa(ctx.app, userB, ctx.getLastMfaCode);

    const chat = await openPrivateChat(agentA, userB.id);

    const messageCount = 50;
    const messageIds: string[] = [];
    for (let i = 0; i < messageCount; i += 1) {
      const msg = await createMessage({
        agent: agentA,
        chatId: chat.id,
        content: `bulk ${i}`,
      });
      messageIds.push(msg.id);
    }

    const result = await syncDelivered(userB.id);
    expect(result.updatedCount).toBe(messageCount);
    expect(result.messageIds).toEqual(expect.arrayContaining(messageIds));
  });

  it('rejects invalid user id', async () => {
    await expect(syncDelivered('   ')).rejects.toThrow('INVALID_USER_ID');
  });
});
