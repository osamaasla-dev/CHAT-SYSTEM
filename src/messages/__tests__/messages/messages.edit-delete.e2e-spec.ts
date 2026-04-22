import { MESSAGE_EDIT_WINDOW_MS } from 'src/messages/constants/message.constants';
import { expectErrorResponse } from 'src/auth/__tests__/utils';
import {
  createMessagesTestContext,
  createUser,
  loginAndVerifyMfa,
  openPrivateChat,
  createMessage,
  editMessage,
  deleteMessage,
  getMessages,
  type MessagesTestContext,
} from '../utils';

describe('Messages Edit/Delete (e2e)', () => {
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

  describe('Edit message', () => {
    it('prevents editing by non-owner', async () => {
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
      const message = await createMessage({
        agent: agentA,
        chatId: chat.id,
        content: 'original',
      });

      const response = await agentB
        .patch(`/messages/${message.id}`)
        .send({ content: 'hijack' })
        .expect(400);

      const errorBody = expectErrorResponse(response.text);
      expect(errorBody.statusCode).toBe(400);
      expect(errorBody.message).toBe('MESSAGE_EDIT_NOT_ALLOWED');
    });

    it('edits a message within the allowed window', async () => {
      const userA = await createUser(ctx.prismaService);
      const userB = await createUser(ctx.prismaService);

      const agentA = await loginAndVerifyMfa(
        ctx.app,
        userA,
        ctx.getLastMfaCode,
      );
      const chat = await openPrivateChat(agentA, userB.id);
      const message = await createMessage({
        agent: agentA,
        chatId: chat.id,
        content: 'original',
      });

      const editResult = await editMessage({
        agent: agentA,
        messageId: message.id,
        content: '  updated  ',
      });

      expect(editResult.messageId).toBe(message.id);
      expect(editResult.chatId).toBe(chat.id);
      expect(editResult.content).toBe('updated');
      expect(editResult.editedAt).toEqual(expect.any(String));

      const stored = await ctx.prismaService.message.findUnique({
        where: { id: message.id },
      });
      expect(stored?.content).toBe('updated');
      expect(stored?.editedAt).not.toBeNull();
    });

    it('rejects edits after the edit window expires', async () => {
      const userA = await createUser(ctx.prismaService);
      const userB = await createUser(ctx.prismaService);

      const agentA = await loginAndVerifyMfa(
        ctx.app,
        userA,
        ctx.getLastMfaCode,
      );
      const chat = await openPrivateChat(agentA, userB.id);
      const message = await createMessage({
        agent: agentA,
        chatId: chat.id,
        content: 'original',
      });

      const expiredAt = new Date(Date.now() - MESSAGE_EDIT_WINDOW_MS - 1000);
      await ctx.prismaService.message.update({
        where: { id: message.id },
        data: { createdAt: expiredAt },
      });

      const response = await agentA
        .patch(`/messages/${message.id}`)
        .send({ content: 'too late' })
        .expect(400);

      const errorBody = expectErrorResponse(response.text);
      expect(errorBody.statusCode).toBe(400);
      expect(errorBody.message).toBe('MESSAGE_EDIT_WINDOW_EXPIRED');
    });
  });

  describe('Delete message', () => {
    it('soft deletes a message for the sender', async () => {
      const userA = await createUser(ctx.prismaService);
      const userB = await createUser(ctx.prismaService);

      const agentA = await loginAndVerifyMfa(
        ctx.app,
        userA,
        ctx.getLastMfaCode,
      );
      const chat = await openPrivateChat(agentA, userB.id);
      const message = await createMessage({
        agent: agentA,
        chatId: chat.id,
        content: 'to delete',
      });

      const deleteResult = await deleteMessage(agentA, message.id);
      expect(deleteResult.messageId).toBe(message.id);
      expect(deleteResult.chatId).toBe(chat.id);
      expect(deleteResult.deletedAt).toEqual(expect.any(String));

      const stored = await ctx.prismaService.message.findUnique({
        where: { id: message.id },
      });
      expect(stored?.deletedAt).not.toBeNull();

      const list = await getMessages(agentA, chat.id);
      const deletedItem = list.items.find((item) => item.id === message.id);
      expect(deletedItem).toBeDefined();
      expect(deletedItem?.isDeleted).toBe(true);
      expect(deletedItem?.content).toBeNull();
    });
  });
});
