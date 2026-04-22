import { expectErrorResponse } from 'src/auth/__tests__/utils';
import {
  createChatsTestContext,
  createUser,
  loginAndVerifyMfa,
  openPrivateChat,
  createMessage,
  getMessages,
  getChatList,
  clearChat,
  deleteChat,
  type ChatsTestContext,
} from '../utils';

describe('Chats Clear/Delete (e2e)', () => {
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

  describe('Clear chat', () => {
    it('clears chat for current user only and keeps chat intact', async () => {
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
      await createMessage(agentA, chat.id, 'message from A');
      await createMessage(agentB, chat.id, 'message from B');

      const beforeClearA = await getMessages(agentA, chat.id);
      expect(beforeClearA.items.length).toBeGreaterThan(0);

      await clearChat(agentA, chat.id);

      const afterClearA = await getMessages(agentA, chat.id);
      expect(afterClearA.items).toHaveLength(0);

      const afterClearB = await getMessages(agentB, chat.id);
      expect(afterClearB.items.length).toBeGreaterThan(0);

      const chatListA = await getChatList(agentA);
      const ids = chatListA.items.map((item) => item.id);
      expect(ids).toContain(chat.id);
    });

    it('rejects clear chat when user is not a participant', async () => {
      const userA = await createUser(ctx.prismaService);
      const userB = await createUser(ctx.prismaService);
      const userC = await createUser(ctx.prismaService);

      const agentA = await loginAndVerifyMfa(
        ctx.app,
        userA,
        ctx.getLastMfaCode,
      );
      const agentC = await loginAndVerifyMfa(
        ctx.app,
        userC,
        ctx.getLastMfaCode,
      );

      const chat = await openPrivateChat(agentA, userB.id);

      const response = await agentC
        .patch(`/chats/${chat.id}/clear`)
        .expect(404);

      const errorBody = expectErrorResponse(response.text);
      expect(errorBody.statusCode).toBe(404);
      expect(errorBody.message).toBe('CHAT_NOT_FOUND');
    });
  });

  describe('Delete chat', () => {
    it('deletes chat for current user while keeping it for the other participant', async () => {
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
      await createMessage(agentA, chat.id, 'message before delete');

      await deleteChat(agentA, chat.id);

      const listA = await getChatList(agentA);
      const listB = await getChatList(agentB);

      expect(listA.items.map((item) => item.id)).not.toContain(chat.id);
      expect(listB.items.map((item) => item.id)).toContain(chat.id);
    });

    it('allows deleting the same chat twice (idempotent delete)', async () => {
      const userA = await createUser(ctx.prismaService);
      const userB = await createUser(ctx.prismaService);

      const agentA = await loginAndVerifyMfa(
        ctx.app,
        userA,
        ctx.getLastMfaCode,
      );

      const chat = await openPrivateChat(agentA, userB.id);

      await deleteChat(agentA, chat.id);
      await deleteChat(agentA, chat.id);
    });

    it('rejects delete chat when user is not a participant', async () => {
      const userA = await createUser(ctx.prismaService);
      const userB = await createUser(ctx.prismaService);
      const userC = await createUser(ctx.prismaService);

      const agentA = await loginAndVerifyMfa(
        ctx.app,
        userA,
        ctx.getLastMfaCode,
      );
      const agentC = await loginAndVerifyMfa(
        ctx.app,
        userC,
        ctx.getLastMfaCode,
      );

      const chat = await openPrivateChat(agentA, userB.id);

      const response = await agentC.delete(`/chats/${chat.id}`).expect(404);

      const errorBody = expectErrorResponse(response.text);
      expect(errorBody.statusCode).toBe(404);
      expect(errorBody.message).toBe('CHAT_NOT_FOUND');
    });
  });
});
