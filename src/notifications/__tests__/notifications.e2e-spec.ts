import request from 'supertest';
import { NotificationType } from '@prisma/client';
import { expectErrorResponse } from 'src/auth/__tests__/utils';
import {
  createMessagesTestContext,
  createUser,
  loginAndVerifyMfa,
  openPrivateChat,
  createMessage,
  expectSuccessResponse,
  type MessagesTestContext,
  type TestAgent,
} from 'src/messages/__tests__/utils';
import { NOTIFICATION_RATE_LIMITS } from 'src/notifications/constants/rate-limit.constants';

const getUnreadCount = async (agent: TestAgent): Promise<number> => {
  const response = await agent.get('/notifications/unread-count').expect(200);
  const body = expectSuccessResponse<{ unreadCount: number }>(response.text);
  return body.data.unreadCount;
};

const markSeen = async (agent: TestAgent, chatId: string) => {
  await agent.post(`/messages/${chatId}/seen`).expect(201);
};

describe('Notifications (e2e)', () => {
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

  it('returns unread notification count and matches the DB count', async () => {
    const userA = await createUser(ctx.prismaService);
    const userB = await createUser(ctx.prismaService);

    const agentA = await loginAndVerifyMfa(ctx.app, userA, ctx.getLastMfaCode);
    const agentB = await loginAndVerifyMfa(ctx.app, userB, ctx.getLastMfaCode);

    const chat = await openPrivateChat(agentA, userB.id);

    const beforeDb = await ctx.prismaService.notification.count({
      where: { userId: userB.id, readAt: null },
    });
    const beforeApi = await getUnreadCount(agentB);
    expect(beforeApi).toBe(beforeDb);

    await createMessage({
      agent: agentA,
      chatId: chat.id,
      content: 'hello from A',
    });

    const afterDb = await ctx.prismaService.notification.count({
      where: { userId: userB.id, readAt: null },
    });
    const afterApi = await getUnreadCount(agentB);

    expect(afterDb).toBe(beforeDb + 1);
    expect(afterApi).toBe(afterDb);

    const senderUnread = await getUnreadCount(agentA);
    expect(senderUnread).toBe(0);
  });

  it('creates a message notification for the recipient only', async () => {
    const userA = await createUser(ctx.prismaService);
    const userB = await createUser(ctx.prismaService);

    const agentA = await loginAndVerifyMfa(ctx.app, userA, ctx.getLastMfaCode);
    await loginAndVerifyMfa(ctx.app, userB, ctx.getLastMfaCode);

    const chat = await openPrivateChat(agentA, userB.id);
    const message = await createMessage({
      agent: agentA,
      chatId: chat.id,
      content: 'notification test',
    });

    const notifications = await ctx.prismaService.notification.findMany({
      where: { messageId: message.id },
    });

    expect(notifications).toHaveLength(1);
    const [notification] = notifications;
    expect(notification.userId).toBe(userB.id);
    expect(notification.type).toBe(NotificationType.MESSAGE);
    expect(notification.actorId).toBe(userA.id);
    expect(notification.chatId).toBe(chat.id);
    expect(notification.messageId).toBe(message.id);
    expect(notification.readAt).toBeNull();

    const senderCount = await ctx.prismaService.notification.count({
      where: { messageId: message.id, userId: userA.id },
    });
    expect(senderCount).toBe(0);
  });

  it('does not create notifications for muted recipients', async () => {
    const userA = await createUser(ctx.prismaService);
    const userB = await createUser(ctx.prismaService);

    const agentA = await loginAndVerifyMfa(ctx.app, userA, ctx.getLastMfaCode);
    const agentB = await loginAndVerifyMfa(ctx.app, userB, ctx.getLastMfaCode);

    const chat = await openPrivateChat(agentA, userB.id);

    await agentB
      .patch(`/chats/${chat.id}/notifications`)
      .send({ mute: true, muteForever: true })
      .expect(200);

    const beforeDb = await ctx.prismaService.notification.count({
      where: { userId: userB.id, readAt: null },
    });

    const message = await createMessage({
      agent: agentA,
      chatId: chat.id,
      content: 'muted should not notify',
    });

    const afterDb = await ctx.prismaService.notification.count({
      where: { userId: userB.id, readAt: null },
    });
    expect(afterDb).toBe(beforeDb);

    const messageNotifications = await ctx.prismaService.notification.count({
      where: { userId: userB.id, messageId: message.id },
    });
    expect(messageNotifications).toBe(0);

    const unreadCount = await getUnreadCount(agentB);
    expect(unreadCount).toBe(beforeDb);
  });

  it('marks notifications read after messages are seen', async () => {
    const userA = await createUser(ctx.prismaService);
    const userB = await createUser(ctx.prismaService);

    const agentA = await loginAndVerifyMfa(ctx.app, userA, ctx.getLastMfaCode);
    const agentB = await loginAndVerifyMfa(ctx.app, userB, ctx.getLastMfaCode);

    const chat = await openPrivateChat(agentA, userB.id);
    const message = await createMessage({
      agent: agentA,
      chatId: chat.id,
      content: 'mark seen notification',
    });

    const notificationBefore = await ctx.prismaService.notification.findFirst({
      where: { userId: userB.id, messageId: message.id },
    });
    expect(notificationBefore).not.toBeNull();
    expect(notificationBefore?.readAt).toBeNull();

    const unreadBefore = await getUnreadCount(agentB);
    expect(unreadBefore).toBeGreaterThan(0);

    await markSeen(agentB, chat.id);

    const notificationAfter = await ctx.prismaService.notification.findFirst({
      where: { userId: userB.id, messageId: message.id },
    });
    expect(notificationAfter?.readAt).not.toBeNull();

    const unreadAfter = await getUnreadCount(agentB);
    expect(unreadAfter).toBe(0);
  });

  it('rejects unread-count requests when unauthenticated', async () => {
    await request(ctx.app.getHttpServer())
      .get('/notifications/unread-count')
      .expect(401);
  });

  it('rate limits unread-count requests', async () => {
    const userA = await createUser(ctx.prismaService);
    const agentA = await loginAndVerifyMfa(ctx.app, userA, ctx.getLastMfaCode);

    const { limit } = NOTIFICATION_RATE_LIMITS.getUnreadCount;
    ctx.redisServiceMock.applyRateLimit.mockResolvedValueOnce({
      attempts: limit + 1,
      limit,
    });

    const response = await agentA
      .get('/notifications/unread-count')
      .expect(429);

    const errorBody = expectErrorResponse(response.text);
    expect(errorBody.statusCode).toBe(429);
  });
});
