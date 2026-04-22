import request from 'supertest';
import { expectErrorResponse } from 'src/auth/__tests__/utils';
import {
  createMessagesTestContext,
  createUser,
  loginAndVerifyMfa,
  openPrivateChat,
  createMessage,
  expectToggleReactionResponse,
  type MessagesTestContext,
} from '../utils';

const toggleReaction = async (
  agent: ReturnType<typeof request.agent>,
  messageId: string,
  emoji: string,
) => {
  const response = await agent
    .post(`/messages/${messageId}/reactions`)
    .send({ emoji })
    .expect(201);

  return expectToggleReactionResponse(response.text);
};

describe('Message Reactions (e2e)', () => {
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

  it('does not duplicate the same emoji and allows different emoji', async () => {
    const userA = await createUser(ctx.prismaService);
    const userB = await createUser(ctx.prismaService);

    const agentA = await loginAndVerifyMfa(ctx.app, userA, ctx.getLastMfaCode);

    const chat = await openPrivateChat(agentA, userB.id);
    const message = await createMessage({
      agent: agentA,
      chatId: chat.id,
      content: 'react me',
    });

    const first = await toggleReaction(agentA, message.id, '👍');
    expect(first.action).toBe('ADDED');
    expect(first.reactions.find((r) => r.emoji === '👍')?.count).toBe(1);
    expect(first.reactions.find((r) => r.emoji === '👍')?.reactedByMe).toBe(
      true,
    );

    const countAfterAdd = await ctx.prismaService.messageReaction.count({
      where: {
        messageId: message.id,
        userId: userA.id,
        emoji: '👍',
      },
    });
    expect(countAfterAdd).toBe(1);

    const second = await toggleReaction(agentA, message.id, '👍');
    expect(second.action).toBe('REMOVED');
    expect(second.reactions.find((r) => r.emoji === '👍')).toBeUndefined();

    const countAfterRemove = await ctx.prismaService.messageReaction.count({
      where: {
        messageId: message.id,
        userId: userA.id,
        emoji: '👍',
      },
    });
    expect(countAfterRemove).toBe(0);

    const third = await toggleReaction(agentA, message.id, '🔥');
    expect(third.action).toBe('ADDED');
    expect(third.reactions.find((r) => r.emoji === '🔥')?.count).toBe(1);

    const countAfterChange = await ctx.prismaService.messageReaction.count({
      where: {
        messageId: message.id,
        userId: userA.id,
        emoji: '🔥',
      },
    });
    expect(countAfterChange).toBe(1);
  });

  it('adds, removes, and changes reactions correctly', async () => {
    const userA = await createUser(ctx.prismaService);
    const userB = await createUser(ctx.prismaService);

    const agentA = await loginAndVerifyMfa(ctx.app, userA, ctx.getLastMfaCode);

    const chat = await openPrivateChat(agentA, userB.id);
    const message = await createMessage({
      agent: agentA,
      chatId: chat.id,
      content: 'react again',
    });

    const added = await toggleReaction(agentA, message.id, '😀');
    expect(added.action).toBe('ADDED');
    expect(added.reactions.find((r) => r.emoji === '😀')?.count).toBe(1);

    const removed = await toggleReaction(agentA, message.id, '😀');
    expect(removed.action).toBe('REMOVED');
    expect(removed.reactions.find((r) => r.emoji === '😀')).toBeUndefined();

    await toggleReaction(agentA, message.id, '🔥');
    const changed = await toggleReaction(agentA, message.id, '💯');
    expect(changed.action).toBe('ADDED');
    expect(changed.reactions.find((r) => r.emoji === '💯')?.count).toBe(1);
    expect(changed.reactions.find((r) => r.emoji === '🔥')).toBeUndefined();

    const total = await ctx.prismaService.messageReaction.count({
      where: {
        messageId: message.id,
        userId: userA.id,
      },
    });
    expect(total).toBe(1);
  });

  it('rejects reactions for missing messages', async () => {
    const userA = await createUser(ctx.prismaService);
    const agentA = await loginAndVerifyMfa(ctx.app, userA, ctx.getLastMfaCode);

    const response = await agentA
      .post('/messages/missing-message/reactions')
      .send({ emoji: '👍' })
      .expect(400);

    const errorBody = expectErrorResponse(response.text);
    expect(errorBody.statusCode).toBe(400);
    expect(errorBody.message).toBe('MESSAGE_NOT_FOUND');
  });

  it('rejects invalid emoji payloads', async () => {
    const userA = await createUser(ctx.prismaService);
    const userB = await createUser(ctx.prismaService);

    const agentA = await loginAndVerifyMfa(ctx.app, userA, ctx.getLastMfaCode);

    const chat = await openPrivateChat(agentA, userB.id);
    const message = await createMessage({
      agent: agentA,
      chatId: chat.id,
      content: 'validate emoji',
    });

    const emptyResponse = await agentA
      .post(`/messages/${message.id}/reactions`)
      .send({ emoji: '' })
      .expect(400);
    const emptyBody = expectErrorResponse(emptyResponse.text);
    expect(emptyBody.statusCode).toBe(400);
    if (Array.isArray(emptyBody.message)) {
      expect(emptyBody.message.join(' ')).toContain(
        'emoji should not be empty',
      );
    } else {
      expect(emptyBody.message).toBe('EMPTY_REACTION_EMOJI');
    }

    const whitespaceResponse = await agentA
      .post(`/messages/${message.id}/reactions`)
      .send({ emoji: '   ' })
      .expect(400);
    const whitespaceBody = expectErrorResponse(whitespaceResponse.text);
    expect(whitespaceBody.statusCode).toBe(400);
    expect(whitespaceBody.message).toBe('EMPTY_REACTION_EMOJI');

    const longEmojiResponse = await agentA
      .post(`/messages/${message.id}/reactions`)
      .send({ emoji: 'a'.repeat(33) })
      .expect(400);
    const longEmojiBody = expectErrorResponse(longEmojiResponse.text);
    expect(longEmojiBody.statusCode).toBe(400);
    if (Array.isArray(longEmojiBody.message)) {
      expect(longEmojiBody.message.join(' ')).toContain(
        'emoji must be shorter than or equal to 32 characters',
      );
    }
  });

  it('rejects reactions when unauthenticated', async () => {
    await request(ctx.app.getHttpServer())
      .post('/messages/any-message/reactions')
      .send({ emoji: '👍' })
      .expect(401);
  });
});
