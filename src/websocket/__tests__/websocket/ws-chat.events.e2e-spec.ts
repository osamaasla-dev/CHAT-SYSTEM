import {
  collectEvents,
  createWsTestContext,
  emitWithAck,
  waitForConnect,
  waitForEvent,
  waitForNoEvent,
  type SocketAck,
  type WsTestContext,
} from '../utils';
import {
  blockUser,
  createMessage,
  createUser,
  openPrivateChat,
} from 'src/messages/__tests__/utils';

describe('WebSocket Chat Events (e2e)', () => {
  let ws: WsTestContext;

  beforeAll(async () => {
    ws = await createWsTestContext();
  });

  beforeEach(() => {
    ws.cleanupSockets();
  });

  afterEach(() => {
    ws.cleanup();
  });

  afterAll(async () => {
    await ws.close();
  });

  it('broadcasts message:new events to connected users', async () => {
    const userA = await createUser(ws.ctx.prismaService);
    const userB = await createUser(ws.ctx.prismaService);

    const { agent: agentA, accessToken: tokenA } =
      await ws.loginAndGetAccessToken(userA);
    const { accessToken: tokenB } = await ws.loginAndGetAccessToken(userB);

    const chat = await openPrivateChat(agentA, userB.id);

    const socketA = ws.buildSocket(tokenA);
    const socketB = ws.buildSocket(tokenB);

    await Promise.all([waitForConnect(socketA), waitForConnect(socketB)]);

    const senderEventPromise = waitForEvent<{
      chatId: string;
      message: {
        id: string;
        senderId: string;
        isOwn: boolean;
        isUnread: boolean;
      };
    }>(socketA, 'message:new');

    const recipientEventPromise = waitForEvent<{
      chatId: string;
      message: {
        id: string;
        senderId: string;
        isOwn: boolean;
        isUnread: boolean;
      };
    }>(socketB, 'message:new');

    const message = await createMessage({
      agent: agentA,
      chatId: chat.id,
      content: 'websocket message',
    });

    const senderEvent = await senderEventPromise;
    const recipientEvent = await recipientEventPromise;

    expect(senderEvent.chatId).toBe(chat.id);
    expect(senderEvent.message.id).toBe(message.id);
    expect(senderEvent.message.senderId).toBe(userA.id);
    expect(senderEvent.message.isOwn).toBe(true);

    expect(recipientEvent.chatId).toBe(chat.id);
    expect(recipientEvent.message.id).toBe(message.id);
    expect(recipientEvent.message.senderId).toBe(userA.id);
    expect(recipientEvent.message.isOwn).toBe(false);
    expect(recipientEvent.message.isUnread).toBe(true);
  });

  it('does not send message:new to non-participants', async () => {
    const userA = await createUser(ws.ctx.prismaService);
    const userB = await createUser(ws.ctx.prismaService);
    const userC = await createUser(ws.ctx.prismaService);

    const { agent: agentA, accessToken: tokenA } =
      await ws.loginAndGetAccessToken(userA);
    const { accessToken: tokenB } = await ws.loginAndGetAccessToken(userB);
    const { accessToken: tokenC } = await ws.loginAndGetAccessToken(userC);

    const chat = await openPrivateChat(agentA, userB.id);

    const socketA = ws.buildSocket(tokenA);
    const socketB = ws.buildSocket(tokenB);
    const socketC = ws.buildSocket(tokenC);

    await Promise.all([
      waitForConnect(socketA),
      waitForConnect(socketB),
      waitForConnect(socketC),
    ]);

    const nonParticipantPromise = waitForNoEvent(socketC, 'message:new');

    await createMessage({
      agent: agentA,
      chatId: chat.id,
      content: 'no event for C',
    });

    await nonParticipantPromise;
  });

  it('delivers message:new to multiple sockets for the same user', async () => {
    const userA = await createUser(ws.ctx.prismaService);
    const userB = await createUser(ws.ctx.prismaService);

    const { agent: agentA } = await ws.loginAndGetAccessToken(userA);
    const { accessToken: tokenB1 } = await ws.loginAndGetAccessToken(userB);
    const { accessToken: tokenB2 } = await ws.loginAndGetAccessToken(userB);

    const chat = await openPrivateChat(agentA, userB.id);

    const socketB1 = ws.buildSocket(tokenB1);
    const socketB2 = ws.buildSocket(tokenB2);

    await Promise.all([waitForConnect(socketB1), waitForConnect(socketB2)]);

    const eventPromise = collectEvents<{
      chatId: string;
      message: { id: string };
    }>(socketB1, 'message:new', 1);

    const eventPromiseSecond = collectEvents<{
      chatId: string;
      message: { id: string };
    }>(socketB2, 'message:new', 1);

    const message = await createMessage({
      agent: agentA,
      chatId: chat.id,
      content: 'multi socket',
    });

    const [firstEvent] = await eventPromise;
    const [secondEvent] = await eventPromiseSecond;

    expect(firstEvent.message.id).toBe(message.id);
    expect(secondEvent.message.id).toBe(message.id);
  });

  it('does not broadcast typing events from non-participants', async () => {
    const userA = await createUser(ws.ctx.prismaService);
    const userB = await createUser(ws.ctx.prismaService);
    const userC = await createUser(ws.ctx.prismaService);

    const { agent: agentA, accessToken: tokenA } =
      await ws.loginAndGetAccessToken(userA);
    const { accessToken: tokenB } = await ws.loginAndGetAccessToken(userB);
    const { accessToken: tokenC } = await ws.loginAndGetAccessToken(userC);

    const chat = await openPrivateChat(agentA, userB.id);

    const socketA = ws.buildSocket(tokenA);
    const socketB = ws.buildSocket(tokenB);
    const socketC = ws.buildSocket(tokenC);

    await Promise.all([
      waitForConnect(socketA),
      waitForConnect(socketB),
      waitForConnect(socketC),
    ]);

    await emitWithAck<SocketAck>(socketA, 'chat:join', { chatId: chat.id });
    await emitWithAck<SocketAck>(socketB, 'chat:join', { chatId: chat.id });

    const noTypingPromise = waitForNoEvent(socketB, 'chat:typing');

    socketC.emit('chat:typing', { chatId: chat.id, isTyping: true });

    await noTypingPromise;
  });

  it('propagates blocked errors for typing events', async () => {
    const userA = await createUser(ws.ctx.prismaService);
    const userB = await createUser(ws.ctx.prismaService);

    const { agent: agentA, accessToken: tokenA } =
      await ws.loginAndGetAccessToken(userA);
    const { agent: agentB, accessToken: tokenB } =
      await ws.loginAndGetAccessToken(userB);

    const chat = await openPrivateChat(agentA, userB.id);
    await blockUser(agentB, userA.id);

    const socketA = ws.buildSocket(tokenA);
    const socketB = ws.buildSocket(tokenB);

    await Promise.all([waitForConnect(socketA), waitForConnect(socketB)]);

    await emitWithAck<SocketAck>(socketA, 'chat:join', { chatId: chat.id });
    await emitWithAck<SocketAck>(socketB, 'chat:join', { chatId: chat.id });

    const typingAck = await emitWithAck<SocketAck>(socketA, 'chat:typing', {
      chatId: chat.id,
      isTyping: true,
    });

    expect(typingAck.status).toBe('error');
    expect(typingAck.message).toBe('BLOCKED');
  });

  it('handles concurrent typing from multiple sockets', async () => {
    const userA = await createUser(ws.ctx.prismaService);
    const userB = await createUser(ws.ctx.prismaService);

    const { agent: agentA, accessToken: tokenA1 } =
      await ws.loginAndGetAccessToken(userA);
    const { accessToken: tokenA2 } = await ws.loginAndGetAccessToken(userA);
    const { accessToken: tokenB } = await ws.loginAndGetAccessToken(userB);

    const chat = await openPrivateChat(agentA, userB.id);

    const socketA1 = ws.buildSocket(tokenA1);
    const socketA2 = ws.buildSocket(tokenA2);
    const socketB = ws.buildSocket(tokenB);

    await Promise.all([
      waitForConnect(socketA1),
      waitForConnect(socketA2),
      waitForConnect(socketB),
    ]);

    await Promise.all([
      emitWithAck<SocketAck>(socketA1, 'chat:join', { chatId: chat.id }),
      emitWithAck<SocketAck>(socketA2, 'chat:join', { chatId: chat.id }),
      emitWithAck<SocketAck>(socketB, 'chat:join', { chatId: chat.id }),
    ]);

    const typingEventsPromise = collectEvents<{
      chatId: string;
      userId: string;
      isTyping: boolean;
    }>(socketB, 'chat:typing', 2);

    await Promise.all([
      emitWithAck<SocketAck>(socketA1, 'chat:typing', {
        chatId: chat.id,
        isTyping: true,
      }),
      emitWithAck<SocketAck>(socketA2, 'chat:typing', {
        chatId: chat.id,
        isTyping: false,
      }),
    ]);

    const typingEvents = await typingEventsPromise;
    expect(typingEvents).toHaveLength(2);
    for (const event of typingEvents) {
      expect(event.chatId).toBe(chat.id);
      expect(event.userId).toBe(userA.id);
    }
  });
});
