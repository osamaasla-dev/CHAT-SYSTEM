import { expectErrorResponse } from 'src/auth/__tests__/utils';
import {
  createMessagesTestContext,
  createUser,
  loginAndVerifyMfa,
  openPrivateChat,
  createMessage,
  getMessages,
  getChatList,
  clearChat,
  delay,
  findChatItem,
  type MessagesTestContext,
} from '../utils';

describe('Messages List (e2e)', () => {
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

  describe('Message list', () => {
    it('returns messages in correct order and scoped to chat', async () => {
      const userA = await createUser(ctx.prismaService);
      const userB = await createUser(ctx.prismaService);
      const userC = await createUser(ctx.prismaService);

      const agentA = await loginAndVerifyMfa(
        ctx.app,
        userA,
        ctx.getLastMfaCode,
      );

      const chatAB = await openPrivateChat(agentA, userB.id);
      await createMessage({
        agent: agentA,
        chatId: chatAB.id,
        content: 'first',
      });
      await delay(10);
      await createMessage({
        agent: agentA,
        chatId: chatAB.id,
        content: 'second',
      });

      const chatAC = await openPrivateChat(agentA, userC.id);
      await createMessage({
        agent: agentA,
        chatId: chatAC.id,
        content: 'other chat',
      });

      const messages = await getMessages(agentA, chatAB.id);
      expect(messages.items.length).toBeGreaterThanOrEqual(2);
      expect(messages.items[0].content).toBe('second');
      expect(messages.items[1].content).toBe('first');
      expect(messages.items.every((item) => item.chatId === chatAB.id)).toBe(
        true,
      );
    });

    it('rejects invalid limit and caps large limits', async () => {
      const userA = await createUser(ctx.prismaService);
      const userB = await createUser(ctx.prismaService);

      const agentA = await loginAndVerifyMfa(
        ctx.app,
        userA,
        ctx.getLastMfaCode,
      );

      const chat = await openPrivateChat(agentA, userB.id);
      await createMessage({
        agent: agentA,
        chatId: chat.id,
        content: 'limit test',
      });

      const invalidLimitResponse = await agentA
        .get(`/messages/${chat.id}`)
        .query({ limit: 0 })
        .expect(400);

      const invalidLimitBody = expectErrorResponse(invalidLimitResponse.text);
      expect(invalidLimitBody.statusCode).toBe(400);

      const cappedList = await getMessages(agentA, chat.id, { limit: 1000 });
      expect(cappedList.meta.limit).toBe(50);
    });

    it('supports pagination with cursor and empty result sets', async () => {
      const userA = await createUser(ctx.prismaService);
      const userB = await createUser(ctx.prismaService);

      const agentA = await loginAndVerifyMfa(
        ctx.app,
        userA,
        ctx.getLastMfaCode,
      );

      const chat = await openPrivateChat(agentA, userB.id);

      const emptyList = await getMessages(agentA, chat.id, { limit: 2 });
      expect(emptyList.items).toHaveLength(0);
      expect(emptyList.meta.nextCursor).toBeNull();

      await createMessage({
        agent: agentA,
        chatId: chat.id,
        content: 'msg 1',
      });
      await delay(5);
      await createMessage({
        agent: agentA,
        chatId: chat.id,
        content: 'msg 2',
      });
      await delay(5);
      await createMessage({
        agent: agentA,
        chatId: chat.id,
        content: 'msg 3',
      });

      const firstPage = await getMessages(agentA, chat.id, { limit: 2 });
      expect(firstPage.items).toHaveLength(2);
      expect(firstPage.meta.nextCursor).not.toBeNull();

      const cursor = firstPage.meta.nextCursor ?? undefined;
      const secondPage = await getMessages(agentA, chat.id, {
        limit: 2,
        cursor,
      });
      expect(secondPage.items.length).toBeGreaterThanOrEqual(1);
      expect(secondPage.items[0].id).not.toBe(firstPage.items[0].id);
    });

    it('shows only messages after a clear action for that user', async () => {
      const userA = await createUser(ctx.prismaService);
      const userB = await createUser(ctx.prismaService);

      const agentA = await loginAndVerifyMfa(
        ctx.app,
        userA,
        ctx.getLastMfaCode,
      );
      const agentB = await loginAndVerifyMfa(
        ctx.app,
        userB,
        ctx.getLastMfaCode,
      );

      const chat = await openPrivateChat(agentA, userB.id);

      await createMessage({
        agent: agentA,
        chatId: chat.id,
        content: 'before clear',
      });

      await clearChat(agentA, chat.id);
      await delay(5);

      await createMessage({
        agent: agentB,
        chatId: chat.id,
        content: 'after clear',
      });

      const messagesA = await getMessages(agentA, chat.id);
      expect(messagesA.items).toHaveLength(1);
      expect(messagesA.items[0].content).toBe('after clear');
    });
  });

  describe('Unread logic', () => {
    it('keeps sender unread count at zero and increments receiver', async () => {
      const userA = await createUser(ctx.prismaService);
      const userB = await createUser(ctx.prismaService);

      const agentA = await loginAndVerifyMfa(
        ctx.app,
        userA,
        ctx.getLastMfaCode,
      );
      const agentB = await loginAndVerifyMfa(
        ctx.app,
        userB,
        ctx.getLastMfaCode,
      );

      const chat = await openPrivateChat(agentA, userB.id);

      await createMessage({
        agent: agentA,
        chatId: chat.id,
        content: 'unread check',
      });

      const listA = await getChatList(agentA);
      const listB = await getChatList(agentB);

      const itemA = findChatItem(listA.items, chat.id);
      const itemB = findChatItem(listB.items, chat.id);

      expect(itemA.unreadCount).toBe(0);
      expect(itemB.unreadCount).toBeGreaterThan(0);
    });
  });
});
