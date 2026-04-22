import request from 'supertest';
import { expectErrorResponse } from 'src/auth/__tests__/utils';
import {
  createMessagesTestContext,
  createUser,
  loginAndVerifyMfa,
  openPrivateChat,
  createMessage,
  getChatList,
  expectSuccessResponse,
  type MessagesTestContext,
} from '../utils';

const markSeen = async (
  agent: ReturnType<typeof request.agent>,
  chatId: string,
) => {
  const response = await agent.post(`/messages/${chatId}/seen`).expect(201);
  const body = expectSuccessResponse<{
    updatedCount: number;
    messageIds: string[];
  }>(response.text);
  return body.data;
};

describe('Message Receipts (e2e)', () => {
  let ctx: MessagesTestContext;

  beforeAll(async () => {
    ctx = await createMessagesTestContext();
  });

  afterEach(() => {
    ctx.cleanup();
  });

  afterAll(async () => {
    await ctx.close();
  });

  it('marks pending messages as seen and clears unread count', async () => {
    const userA = await createUser(ctx.prismaService);
    const userB = await createUser(ctx.prismaService);

    const agentA = await loginAndVerifyMfa(ctx.app, userA, ctx.getLastMfaCode);
    const agentB = await loginAndVerifyMfa(ctx.app, userB, ctx.getLastMfaCode);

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

    const listBefore = await getChatList(agentB);
    const itemBefore = listBefore.items.find((entry) => entry.id === chat.id);
    expect(itemBefore?.unreadCount).toBeGreaterThan(0);

    const seenResult = await markSeen(agentB, chat.id);
    expect(seenResult.updatedCount).toBeGreaterThanOrEqual(2);
    expect(seenResult.messageIds).toEqual(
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
    expect(receipts.length).toBe(2);
    for (const receipt of receipts) {
      expect(receipt.seenAt).not.toBeNull();
    }

    const listAfter = await getChatList(agentB);
    const itemAfter = listAfter.items.find((entry) => entry.id === chat.id);
    expect(itemAfter?.unreadCount).toBe(0);
  });

  it('is idempotent when there are no pending receipts', async () => {
    const userA = await createUser(ctx.prismaService);
    const userB = await createUser(ctx.prismaService);

    const agentA = await loginAndVerifyMfa(ctx.app, userA, ctx.getLastMfaCode);
    const agentB = await loginAndVerifyMfa(ctx.app, userB, ctx.getLastMfaCode);

    const chat = await openPrivateChat(agentA, userB.id);
    await createMessage({
      agent: agentA,
      chatId: chat.id,
      content: 'hello',
    });

    await markSeen(agentB, chat.id);

    const second = await markSeen(agentB, chat.id);
    expect(second.updatedCount).toBe(0);
    expect(second.messageIds).toHaveLength(0);
  });

  it('does not create or update receipts for sender messages', async () => {
    const userA = await createUser(ctx.prismaService);
    const userB = await createUser(ctx.prismaService);

    const agentA = await loginAndVerifyMfa(ctx.app, userA, ctx.getLastMfaCode);
    const agentB = await loginAndVerifyMfa(ctx.app, userB, ctx.getLastMfaCode);

    const chat = await openPrivateChat(agentA, userB.id);
    const message = await createMessage({
      agent: agentA,
      chatId: chat.id,
      content: 'self receipt check',
    });

    const senderResult = await markSeen(agentA, chat.id);
    expect(senderResult.updatedCount).toBe(0);
    expect(senderResult.messageIds).toHaveLength(0);

    const senderReceipt = await ctx.prismaService.messageReceipt.findUnique({
      where: {
        messageId_userId: {
          messageId: message.id,
          userId: userA.id,
        },
      },
    });
    expect(senderReceipt).not.toBeNull();
    expect(senderReceipt?.seenAt).toBeNull();

    const receiverResult = await markSeen(agentB, chat.id);
    expect(receiverResult.updatedCount).toBeGreaterThanOrEqual(1);
  });

  it('is safe under concurrent markSeen calls', async () => {
    const userA = await createUser(ctx.prismaService);
    const userB = await createUser(ctx.prismaService);

    const agentA = await loginAndVerifyMfa(ctx.app, userA, ctx.getLastMfaCode);
    const agentB = await loginAndVerifyMfa(ctx.app, userB, ctx.getLastMfaCode);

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
      markSeen(agentB, chat.id),
      markSeen(agentB, chat.id),
      markSeen(agentB, chat.id),
    ]);

    const totalUpdated = results.reduce(
      (sum, result) => sum + result.updatedCount,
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
      expect(receipt.seenAt).not.toBeNull();
    }
  });

  it('returns zero updates for empty chats', async () => {
    const userA = await createUser(ctx.prismaService);
    const userB = await createUser(ctx.prismaService);

    const agentA = await loginAndVerifyMfa(ctx.app, userA, ctx.getLastMfaCode);
    const agentB = await loginAndVerifyMfa(ctx.app, userB, ctx.getLastMfaCode);

    const chat = await openPrivateChat(agentA, userB.id);

    const result = await markSeen(agentB, chat.id);
    expect(result.updatedCount).toBe(0);
    expect(result.messageIds).toHaveLength(0);
  });

  it('marks large batches of messages as seen', async () => {
    const userA = await createUser(ctx.prismaService);
    const userB = await createUser(ctx.prismaService);

    const agentA = await loginAndVerifyMfa(ctx.app, userA, ctx.getLastMfaCode);
    const agentB = await loginAndVerifyMfa(ctx.app, userB, ctx.getLastMfaCode);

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

    const result = await markSeen(agentB, chat.id);
    expect(result.updatedCount).toBe(messageCount);
    expect(result.messageIds).toEqual(expect.arrayContaining(messageIds));
  });

  it('does not mark messages in other chats', async () => {
    const userA = await createUser(ctx.prismaService);
    const userB = await createUser(ctx.prismaService);
    const userC = await createUser(ctx.prismaService);

    const agentA = await loginAndVerifyMfa(ctx.app, userA, ctx.getLastMfaCode);
    const agentB = await loginAndVerifyMfa(ctx.app, userB, ctx.getLastMfaCode);
    const agentC = await loginAndVerifyMfa(ctx.app, userC, ctx.getLastMfaCode);

    const chatAB = await openPrivateChat(agentA, userB.id);
    const chatBC = await openPrivateChat(agentB, userC.id);

    const msgAB = await createMessage({
      agent: agentA,
      chatId: chatAB.id,
      content: 'from A to B',
    });
    const msgBC = await createMessage({
      agent: agentC,
      chatId: chatBC.id,
      content: 'from C to B',
    });

    const result = await markSeen(agentB, chatAB.id);
    expect(result.messageIds).toEqual(expect.arrayContaining([msgAB.id]));

    const receiptOther = await ctx.prismaService.messageReceipt.findUnique({
      where: {
        messageId_userId: {
          messageId: msgBC.id,
          userId: userB.id,
        },
      },
    });
    expect(receiptOther?.seenAt).toBeNull();
  });

  it('rejects marking seen when user is not a participant', async () => {
    const userA = await createUser(ctx.prismaService);
    const userB = await createUser(ctx.prismaService);
    const userC = await createUser(ctx.prismaService);

    const agentA = await loginAndVerifyMfa(ctx.app, userA, ctx.getLastMfaCode);
    const agentC = await loginAndVerifyMfa(ctx.app, userC, ctx.getLastMfaCode);

    const chat = await openPrivateChat(agentA, userB.id);

    const response = await agentC.post(`/messages/${chat.id}/seen`).expect(400);

    const errorBody = expectErrorResponse(response.text);
    expect(errorBody.statusCode).toBe(400);
    expect(errorBody.message).toBe('NOT_CHAT_PARTICIPANT');
  });

  it('rejects marking seen when blocked', async () => {
    const userA = await createUser(ctx.prismaService);
    const userB = await createUser(ctx.prismaService);

    const agentA = await loginAndVerifyMfa(ctx.app, userA, ctx.getLastMfaCode);
    const agentB = await loginAndVerifyMfa(ctx.app, userB, ctx.getLastMfaCode);

    const chat = await openPrivateChat(agentA, userB.id);
    await createMessage({
      agent: agentA,
      chatId: chat.id,
      content: 'before block',
    });

    await agentB.post('/blocks').send({ blockedUserId: userA.id }).expect(201);

    const response = await agentB.post(`/messages/${chat.id}/seen`).expect(400);

    const errorBody = expectErrorResponse(response.text);
    expect(errorBody.statusCode).toBe(400);
    expect(errorBody.message).toBe('BLOCKED');
  });

  it('rejects invalid chat id', async () => {
    const userA = await createUser(ctx.prismaService);
    const agentA = await loginAndVerifyMfa(ctx.app, userA, ctx.getLastMfaCode);

    const response = await agentA.post('/messages/%20/seen').expect(400);
    const errorBody = expectErrorResponse(response.text);
    expect(errorBody.statusCode).toBe(400);
    expect(errorBody.message).toBe('INVALID_CHAT_ID');
  });

  it('rejects unauthenticated mark seen requests', async () => {
    const userA = await createUser(ctx.prismaService);
    const userB = await createUser(ctx.prismaService);
    const agentA = await loginAndVerifyMfa(ctx.app, userA, ctx.getLastMfaCode);

    const chat = await openPrivateChat(agentA, userB.id);

    await request(ctx.app.getHttpServer())
      .post(`/messages/${chat.id}/seen`)
      .expect(401);
  });
});
