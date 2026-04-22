import { expectErrorResponse } from 'src/auth/__tests__/utils';
import {
  createChatsTestContext,
  createUser,
  loginAndVerifyMfa,
  openPrivateChat,
  type ChatsTestContext,
} from '../utils';

describe('Chats Private (e2e)', () => {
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

  it('creates a private chat between two users', async () => {
    const userA = await createUser(ctx.prismaService);
    const userB = await createUser(ctx.prismaService);

    const agentA = await loginAndVerifyMfa(ctx.app, userA, ctx.getLastMfaCode);
    const chat = await openPrivateChat(agentA, userB.id);

    expect(chat.otherUser.id).toBe(userB.id);
    expect(chat.otherUser.username).toBe(userB.username);
    expect(chat.notificationsMuted).toBe(false);
    expect(chat.muteUntil).toBeNull();

    const participantCount = await ctx.prismaService.chatParticipant.count({
      where: { chatId: chat.id },
    });
    expect(participantCount).toBe(2);
  });

  it('returns existing chat instead of creating duplicates', async () => {
    const userA = await createUser(ctx.prismaService);
    const userB = await createUser(ctx.prismaService);

    const agentA = await loginAndVerifyMfa(ctx.app, userA, ctx.getLastMfaCode);
    const firstChat = await openPrivateChat(agentA, userB.id);
    const secondChat = await openPrivateChat(agentA, userB.id);

    expect(secondChat.id).toBe(firstChat.id);

    const privateKey = [userA.id, userB.id].sort().join('_');
    const chatCount = await ctx.prismaService.chat.count({
      where: { privateKey },
    });
    expect(chatCount).toBe(1);
  });

  it('fails when trying to create chat with a non-existent user', async () => {
    const userA = await createUser(ctx.prismaService);
    const agentA = await loginAndVerifyMfa(ctx.app, userA, ctx.getLastMfaCode);

    const response = await agentA
      .get('/chats/private/non-existent-user')
      .expect(404);

    const errorBody = expectErrorResponse(response.text);
    expect(errorBody.statusCode).toBe(404);
    expect(errorBody.message).toBe('User not found');
  });

  it('fails when trying to create chat with self', async () => {
    const userA = await createUser(ctx.prismaService);
    const agentA = await loginAndVerifyMfa(ctx.app, userA, ctx.getLastMfaCode);

    const response = await agentA.get(`/chats/private/${userA.id}`).expect(400);

    const errorBody = expectErrorResponse(response.text);
    expect(errorBody.statusCode).toBe(400);
    expect(errorBody.message).toBe('CANNOT_CHAT_WITH_SELF');
  });
});
