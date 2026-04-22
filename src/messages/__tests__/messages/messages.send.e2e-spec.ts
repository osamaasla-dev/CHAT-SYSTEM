import request from 'supertest';
import { MessageContentType } from '@prisma/client';
import { expectErrorResponse } from 'src/auth/__tests__/utils';
import {
  createMessagesTestContext,
  createUser,
  loginAndVerifyMfa,
  openPrivateChat,
  createMessage,
  getChatList,
  blockUser,
  deleteChat,
  delay,
  type MessagesTestContext,
} from '../utils';

const buildClientMessageId = (suffix: string) => `client-${suffix}`;

describe('Messages Send (e2e)', () => {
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

  describe('Send message', () => {
    it('sends a text message successfully and trims content', async () => {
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
        content: '  Hello World  ',
      });

      expect(message.chatId).toBe(chat.id);
      expect(message.senderId).toBe(userA.id);
      expect(message.content).toBe('Hello World');
      expect(message.contentType).toBe(MessageContentType.TEXT);
      expect(message.isOwn).toBe(true);
      expect(message.isUnread).toBe(false);

      const stored = await ctx.prismaService.message.findUnique({
        where: { id: message.id },
      });
      expect(stored).not.toBeNull();
      expect(stored?.senderId).toBe(userA.id);
      expect(stored?.chatId).toBe(chat.id);
      expect(stored?.content).toBe('Hello World');

      const chatRow = await ctx.prismaService.chat.findUnique({
        where: { id: chat.id },
      });
      expect(chatRow?.lastMessageAt).not.toBeNull();

      const list = await getChatList(agentA);
      const chatItem = list.items.find((item) => item.id === chat.id);
      expect(chatItem?.lastMessage?.content).toBe('Hello World');
    });

    it('sends a minimal content message', async () => {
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
        content: 'a',
      });

      expect(message.content).toBe('a');
    });

    it('updates chat order after new messages', async () => {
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
        content: 'older message',
      });

      await delay(10);

      const chatAC = await openPrivateChat(agentA, userC.id);
      await createMessage({
        agent: agentA,
        chatId: chatAC.id,
        content: 'newer message',
      });

      const list = await getChatList(agentA);
      expect(list.items[0].id).toBe(chatAC.id);
      expect(list.items[0].lastMessage?.content).toBe('newer message');
      expect(list.items[1].id).toBe(chatAB.id);
    });
  });

  describe('Validation', () => {
    it('rejects empty message content', async () => {
      const userA = await createUser(ctx.prismaService);
      const userB = await createUser(ctx.prismaService);

      const agentA = await loginAndVerifyMfa(
        ctx.app,
        userA,
        ctx.getLastMfaCode,
      );
      const chat = await openPrivateChat(agentA, userB.id);

      const response = await agentA
        .post('/messages')
        .send({ chatId: chat.id, content: '   ' })
        .expect(400);

      const errorBody = expectErrorResponse(response.text);
      expect(errorBody.statusCode).toBe(400);
      expect(errorBody.message).toBe('EMPTY_MESSAGE_CONTENT');
    });

    it('rejects invalid chatId formats', async () => {
      const userA = await createUser(ctx.prismaService);
      const agentA = await loginAndVerifyMfa(
        ctx.app,
        userA,
        ctx.getLastMfaCode,
      );

      const invalidPayloads: Record<string, unknown>[] = [
        { chatId: '', content: 'hello' },
        { chatId: '   ', content: 'hello' },
        { chatId: null, content: 'hello' },
        { chatId: 123, content: 'hello' },
        { chatId: 'a'.repeat(65), content: 'hello' },
      ];

      for (const payload of invalidPayloads) {
        const response = await agentA
          .post('/messages')
          .send(payload)
          .expect(400);

        const errorBody = expectErrorResponse(response.text);
        expect(errorBody.statusCode).toBe(400);
      }
    });
  });

  describe('Authorization', () => {
    it('rejects sending when user is unauthenticated', async () => {
      await request(ctx.app.getHttpServer())
        .post('/messages')
        .send({ chatId: 'any-chat', content: 'hello' })
        .expect(401);
    });

    it('rejects sending when user is not a chat participant', async () => {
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
        .post('/messages')
        .send({ chatId: chat.id, content: 'hello' })
        .expect(400);

      const errorBody = expectErrorResponse(response.text);
      expect(errorBody.statusCode).toBe(400);
      expect(errorBody.message).toBe('NOT_CHAT_PARTICIPANT');
    });

    it('rejects sending when chat does not exist', async () => {
      const userA = await createUser(ctx.prismaService);
      const agentA = await loginAndVerifyMfa(
        ctx.app,
        userA,
        ctx.getLastMfaCode,
      );

      const response = await agentA
        .post('/messages')
        .send({ chatId: 'missing-chat', content: 'hello' })
        .expect(400);

      const errorBody = expectErrorResponse(response.text);
      expect(errorBody.statusCode).toBe(400);
      expect(errorBody.message).toBe('NOT_CHAT_PARTICIPANT');
    });
  });

  describe('Block logic', () => {
    it('rejects sending when sender is blocked by receiver', async () => {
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

      await blockUser(agentA, userB.id);

      const response = await agentB
        .post('/messages')
        .send({ chatId: chat.id, content: 'blocked message' })
        .expect(400);

      const errorBody = expectErrorResponse(response.text);
      expect(errorBody.statusCode).toBe(400);
      expect(errorBody.message).toBe('BLOCKED');
    });

    it('rejects sending when receiver is blocked by sender', async () => {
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

      await blockUser(agentB, userA.id);

      const response = await agentA
        .post('/messages')
        .send({ chatId: chat.id, content: 'blocked message' })
        .expect(400);

      const errorBody = expectErrorResponse(response.text);
      expect(errorBody.statusCode).toBe(400);
      expect(errorBody.message).toBe('BLOCKED');
    });
  });

  describe('Idempotency', () => {
    it('returns the same message for repeated clientMessageId', async () => {
      const userA = await createUser(ctx.prismaService);
      const userB = await createUser(ctx.prismaService);

      const agentA = await loginAndVerifyMfa(
        ctx.app,
        userA,
        ctx.getLastMfaCode,
      );
      const chat = await openPrivateChat(agentA, userB.id);

      const clientMessageId = buildClientMessageId('same');
      const first = await createMessage({
        agent: agentA,
        chatId: chat.id,
        content: 'hello',
        clientMessageId,
      });
      const second = await createMessage({
        agent: agentA,
        chatId: chat.id,
        content: 'hello',
        clientMessageId,
      });

      expect(second.id).toBe(first.id);

      const count = await ctx.prismaService.message.count({
        where: {
          chatId: chat.id,
          senderId: userA.id,
          clientMessageId,
        },
      });
      expect(count).toBe(1);
    });

    it('creates a new message for a different clientMessageId', async () => {
      const userA = await createUser(ctx.prismaService);
      const userB = await createUser(ctx.prismaService);

      const agentA = await loginAndVerifyMfa(
        ctx.app,
        userA,
        ctx.getLastMfaCode,
      );
      const chat = await openPrivateChat(agentA, userB.id);

      const first = await createMessage({
        agent: agentA,
        chatId: chat.id,
        content: 'first',
        clientMessageId: buildClientMessageId('one'),
      });
      const second = await createMessage({
        agent: agentA,
        chatId: chat.id,
        content: 'second',
        clientMessageId: buildClientMessageId('two'),
      });

      expect(second.id).not.toBe(first.id);

      const count = await ctx.prismaService.message.count({
        where: {
          chatId: chat.id,
          senderId: userA.id,
        },
      });
      expect(count).toBe(2);
    });

    it('scopes idempotency per sender', async () => {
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

      const clientMessageId = buildClientMessageId('shared');
      const messageA = await createMessage({
        agent: agentA,
        chatId: chat.id,
        content: 'from A',
        clientMessageId,
      });
      const messageB = await createMessage({
        agent: agentB,
        chatId: chat.id,
        content: 'from B',
        clientMessageId,
      });

      expect(messageA.id).not.toBe(messageB.id);

      const rows = await ctx.prismaService.message.findMany({
        where: {
          chatId: chat.id,
          clientMessageId,
        },
      });
      const senderIds = rows.map((row) => row.senderId);
      expect(rows.length).toBe(2);
      expect(senderIds).toContain(userA.id);
      expect(senderIds).toContain(userB.id);
    });
  });

  describe('Deleted chat behavior', () => {
    it('rejects sending from a deleted chat participant and allows the other user', async () => {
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

      await deleteChat(agentA, chat.id);

      const response = await agentA
        .post('/messages')
        .send({ chatId: chat.id, content: 'should fail' })
        .expect(400);

      const errorBody = expectErrorResponse(response.text);
      expect(errorBody.statusCode).toBe(400);
      expect(errorBody.message).toBe('NOT_CHAT_PARTICIPANT');

      await createMessage({
        agent: agentB,
        chatId: chat.id,
        content: 'from B',
      });

      const listA = await getChatList(agentA);
      const ids = listA.items.map((item) => item.id);
      expect(ids).toContain(chat.id);
    });
  });
});
