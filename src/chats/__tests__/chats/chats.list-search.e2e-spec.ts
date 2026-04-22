import { MessageContentType } from '@prisma/client';
import {
  createChatsTestContext,
  createUser,
  createUserWithLabels,
  loginAndVerifyMfa,
  openPrivateChat,
  createMessage,
  getChatList,
  delay,
  findChatItem,
  type ChatsTestContext,
} from '../utils';

describe('Chats List/Search (e2e)', () => {
  let ctx: ChatsTestContext;

  beforeAll(async () => {
    ctx = await createChatsTestContext();
  });

  afterEach(() => {
    ctx.cleanup();
  });

  afterAll(async () => {
    await ctx.close();
  });

  describe('Chat list', () => {
    it('returns chats that belong to the user only', async () => {
      const userA = await createUser(ctx.prismaService);
      const userB = await createUser(ctx.prismaService);
      const userC = await createUser(ctx.prismaService);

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

      const chatAB = await openPrivateChat(agentA, userB.id);
      const chatBC = await openPrivateChat(agentB, userC.id);

      const list = await getChatList(agentA);
      const ids = list.items.map((item) => item.id);

      expect(ids).toContain(chatAB.id);
      expect(ids).not.toContain(chatBC.id);
    });

    it('orders chats by last message activity', async () => {
      const userA = await createUser(ctx.prismaService);
      const userB = await createUser(ctx.prismaService);
      const userC = await createUser(ctx.prismaService);

      const agentA = await loginAndVerifyMfa(
        ctx.app,
        userA,
        ctx.getLastMfaCode,
      );
      const chatAB = await openPrivateChat(agentA, userB.id);
      await createMessage(agentA, chatAB.id, 'first message');

      await delay(10);

      const chatAC = await openPrivateChat(agentA, userC.id);
      await createMessage(agentA, chatAC.id, 'second message');

      const list = await getChatList(agentA);
      expect(list.items.length).toBeGreaterThanOrEqual(2);

      expect(list.items[0].id).toBe(chatAC.id);
      expect(list.items[0].lastMessage?.content).toBe('second message');
      expect(list.items[0].lastMessage?.contentType).toBe(
        MessageContentType.TEXT,
      );

      expect(list.items[1].id).toBe(chatAB.id);
      expect(list.items[1].lastMessage?.content).toBe('first message');
    });

    it('respects pagination and limit', async () => {
      const userA = await createUser(ctx.prismaService);
      const userB = await createUser(ctx.prismaService);
      const userC = await createUser(ctx.prismaService);

      const agentA = await loginAndVerifyMfa(
        ctx.app,
        userA,
        ctx.getLastMfaCode,
      );
      const chatAB = await openPrivateChat(agentA, userB.id);
      await createMessage(agentA, chatAB.id, 'older');

      await delay(10);

      const chatAC = await openPrivateChat(agentA, userC.id);
      await createMessage(agentA, chatAC.id, 'newer');

      const pageOne = await getChatList(agentA, { limit: 1 });
      expect(pageOne.items).toHaveLength(1);
      expect(pageOne.meta.limit).toBe(1);
      expect(pageOne.meta.nextCursor).not.toBeNull();

      const firstId = pageOne.items[0].id;
      const cursor = pageOne.meta.nextCursor;

      const pageTwo = await getChatList(agentA, {
        limit: 1,
        cursor: cursor ?? undefined,
      });
      expect(pageTwo.items).toHaveLength(1);
      expect(pageTwo.items[0].id).not.toBe(firstId);
    });

    it('returns unread chats only when filter=UNREAD and empty otherwise', async () => {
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
      await createMessage(agentA, chat.id, 'unread for userB');

      const unreadForB = await getChatList(agentB, { filter: 'UNREAD' });
      expect(unreadForB.items).toHaveLength(1);
      const chatItemB = findChatItem(unreadForB.items, chat.id);
      expect(chatItemB.unreadCount).toBeGreaterThan(0);

      const unreadForA = await getChatList(agentA, { filter: 'UNREAD' });
      expect(unreadForA.items).toHaveLength(0);
    });
  });

  describe('Search', () => {
    it('searches chats by username and display name and scopes to the user', async () => {
      const userA = await createUser(ctx.prismaService);
      const userB = await createUserWithLabels(ctx.prismaService, {
        namePrefix: 'Alice',
        usernamePrefix: 'alice',
      });
      const userC = await createUserWithLabels(ctx.prismaService, {
        namePrefix: 'Bob',
        usernamePrefix: 'bob',
      });
      const userD = await createUserWithLabels(ctx.prismaService, {
        namePrefix: 'Alice',
        usernamePrefix: 'alice',
      });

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

      const chatAB = await openPrivateChat(agentA, userB.id);
      const chatAC = await openPrivateChat(agentA, userC.id);
      const chatAD = await openPrivateChat(agentA, userD.id);
      const chatBC = await openPrivateChat(agentB, userC.id);

      const searchByUsername = await getChatList(agentA, { search: 'alice' });
      const usernameIds = searchByUsername.items.map((item) => item.id);
      expect(usernameIds).toContain(chatAB.id);
      expect(usernameIds).toContain(chatAD.id);
      expect(usernameIds).not.toContain(chatAC.id);
      expect(usernameIds).not.toContain(chatBC.id);

      const searchByName = await getChatList(agentA, { search: 'Alice' });
      const nameIds = searchByName.items.map((item) => item.id);
      expect(nameIds).toContain(chatAB.id);
      expect(nameIds).toContain(chatAD.id);
      expect(nameIds).not.toContain(chatAC.id);
      expect(nameIds).not.toContain(chatBC.id);
    });

    it('respects pagination for search results', async () => {
      const userA = await createUser(ctx.prismaService);
      const userB = await createUserWithLabels(ctx.prismaService, {
        namePrefix: 'Alice',
        usernamePrefix: 'alice',
      });
      const userC = await createUserWithLabels(ctx.prismaService, {
        namePrefix: 'Alice',
        usernamePrefix: 'alice',
      });

      const agentA = await loginAndVerifyMfa(
        ctx.app,
        userA,
        ctx.getLastMfaCode,
      );
      const chatAB = await openPrivateChat(agentA, userB.id);
      const chatAC = await openPrivateChat(agentA, userC.id);

      const firstPage = await getChatList(agentA, {
        search: 'Alice',
        limit: 1,
      });
      expect(firstPage.items).toHaveLength(1);
      expect(firstPage.meta.nextCursor).not.toBeNull();

      const cursor = firstPage.meta.nextCursor ?? undefined;
      const secondPage = await getChatList(agentA, {
        search: 'Alice',
        limit: 1,
        cursor,
      });

      expect(secondPage.items).toHaveLength(1);
      expect(secondPage.items[0].id).not.toBe(firstPage.items[0].id);
      const returnedIds = [firstPage.items[0].id, secondPage.items[0].id];
      expect(returnedIds).toContain(chatAB.id);
      expect(returnedIds).toContain(chatAC.id);
    });
  });
});
