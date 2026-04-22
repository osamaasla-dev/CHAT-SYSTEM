import { expectErrorResponse } from 'src/auth/__tests__/utils';
import {
  createChatsTestContext,
  createUser,
  loginAndVerifyMfa,
  openPrivateChat,
  createMessage,
  getChatList,
  findChatItem,
  expectSuccessResponse,
  type ChatsTestContext,
} from '../utils';

describe('Chats Mute (e2e)', () => {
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

  it('mutes and unmutes chat notifications', async () => {
    const userA = await createUser(ctx.prismaService);
    const userB = await createUser(ctx.prismaService);

    const agentA = await loginAndVerifyMfa(ctx.app, userA, ctx.getLastMfaCode);
    const agentB = await loginAndVerifyMfa(ctx.app, userB, ctx.getLastMfaCode);

    const chat = await openPrivateChat(agentA, userB.id);

    await agentB
      .patch(`/chats/${chat.id}/notifications`)
      .send({ mute: true, muteForever: true })
      .expect(200);

    const mutedList = await getChatList(agentB);
    const mutedItem = findChatItem(mutedList.items, chat.id);
    expect(mutedItem.notificationsMuted).toBe(true);
    expect(mutedItem.muteUntil).toBeNull();

    await agentB
      .patch(`/chats/${chat.id}/notifications`)
      .send({ mute: false })
      .expect(200);

    const unmutedList = await getChatList(agentB);
    const unmutedItem = findChatItem(unmutedList.items, chat.id);
    expect(unmutedItem.notificationsMuted).toBe(false);
    expect(unmutedItem.muteUntil).toBeNull();
  });

  it('still receives messages while muted but suppresses notifications', async () => {
    const userA = await createUser(ctx.prismaService);
    const userB = await createUser(ctx.prismaService);

    const agentA = await loginAndVerifyMfa(ctx.app, userA, ctx.getLastMfaCode);
    const agentB = await loginAndVerifyMfa(ctx.app, userB, ctx.getLastMfaCode);

    const chat = await openPrivateChat(agentA, userB.id);

    await agentB
      .patch(`/chats/${chat.id}/notifications`)
      .send({ mute: true, muteForever: true })
      .expect(200);

    const unreadBefore = await agentB
      .get('/notifications/unread-count')
      .expect(200);
    const unreadBeforeBody = expectSuccessResponse<{ unreadCount: number }>(
      unreadBefore.text,
    );
    expect(unreadBeforeBody.data.unreadCount).toBe(0);

    await createMessage(agentA, chat.id, 'message while muted');

    const unreadAfter = await agentB
      .get('/notifications/unread-count')
      .expect(200);
    const unreadAfterBody = expectSuccessResponse<{ unreadCount: number }>(
      unreadAfter.text,
    );
    expect(unreadAfterBody.data.unreadCount).toBe(0);

    const list = await getChatList(agentB);
    const mutedItem = findChatItem(list.items, chat.id);
    expect(mutedItem.notificationsMuted).toBe(true);
    expect(mutedItem.unreadCount).toBeGreaterThan(0);
  });

  it('rejects mute when user is not a participant', async () => {
    const userA = await createUser(ctx.prismaService);
    const userB = await createUser(ctx.prismaService);
    const userC = await createUser(ctx.prismaService);

    const agentA = await loginAndVerifyMfa(ctx.app, userA, ctx.getLastMfaCode);
    const agentC = await loginAndVerifyMfa(ctx.app, userC, ctx.getLastMfaCode);

    const chat = await openPrivateChat(agentA, userB.id);

    const response = await agentC
      .patch(`/chats/${chat.id}/notifications`)
      .send({ mute: true, muteForever: true })
      .expect(404);

    const errorBody = expectErrorResponse(response.text);
    expect(errorBody.statusCode).toBe(404);
    expect(errorBody.message).toBe('CHAT_NOT_FOUND');
  });
});
