import {
  collectEvents,
  createWsTestContext,
  emitWithAck,
  waitForConnect,
  waitForDisconnect,
  waitForEvent,
  waitForNoEvent,
  type SocketAck,
  type WsTestContext,
} from '../utils';
import { createUser, openPrivateChat } from 'src/messages/__tests__/utils';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

describe('WebSocket Chat Rooms (e2e)', () => {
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

  it('joins and leaves chat rooms and delivers typing events', async () => {
    const userA = await createUser(ws.ctx.prismaService);
    const userB = await createUser(ws.ctx.prismaService);

    const { agent: agentA, accessToken: tokenA } =
      await ws.loginAndGetAccessToken(userA);
    const { accessToken: tokenB } = await ws.loginAndGetAccessToken(userB);

    const chat = await openPrivateChat(agentA, userB.id);

    const socketA = ws.buildSocket(tokenA);
    const socketB = ws.buildSocket(tokenB);

    await Promise.all([waitForConnect(socketA), waitForConnect(socketB)]);

    const joinA = await emitWithAck<SocketAck>(socketA, 'chat:join', {
      chatId: chat.id,
    });
    const joinB = await emitWithAck<SocketAck>(socketB, 'chat:join', {
      chatId: chat.id,
    });
    expect(joinA.status).toBe('success');
    expect(joinB.status).toBe('success');

    const typingEventPromise = waitForEvent<{
      chatId: string;
      userId: string;
      isTyping: boolean;
    }>(socketB, 'chat:typing');

    const typingAck = await emitWithAck<SocketAck>(socketA, 'chat:typing', {
      chatId: chat.id,
      isTyping: true,
    });
    expect(typingAck.status).toBe('success');

    const typingEvent = await typingEventPromise;
    expect(typingEvent.chatId).toBe(chat.id);
    expect(typingEvent.userId).toBe(userA.id);
    expect(typingEvent.isTyping).toBe(true);

    const leaveB = await emitWithAck<SocketAck>(socketB, 'chat:leave', {
      chatId: chat.id,
    });
    expect(leaveB.status).toBe('success');

    const noTypingPromise = waitForNoEvent(socketB, 'chat:typing');

    await emitWithAck<SocketAck>(socketA, 'chat:typing', {
      chatId: chat.id,
      isTyping: true,
    });

    await noTypingPromise;
  });

  it('allows joining the same room twice', async () => {
    const userA = await createUser(ws.ctx.prismaService);
    const userB = await createUser(ws.ctx.prismaService);

    const { agent: agentA, accessToken: tokenA } =
      await ws.loginAndGetAccessToken(userA);

    const chat = await openPrivateChat(agentA, userB.id);

    const socket = ws.buildSocket(tokenA);
    await waitForConnect(socket);

    const firstJoin = await emitWithAck<SocketAck>(socket, 'chat:join', {
      chatId: chat.id,
    });
    const secondJoin = await emitWithAck<SocketAck>(socket, 'chat:join', {
      chatId: chat.id,
    });

    expect(firstJoin.status).toBe('success');
    expect(secondJoin.status).toBe('success');
  });

  it('allows leaving a room that was not joined', async () => {
    const userA = await createUser(ws.ctx.prismaService);
    const { accessToken } = await ws.loginAndGetAccessToken(userA);

    const socket = ws.buildSocket(accessToken);
    await waitForConnect(socket);

    const leaveAck = await emitWithAck<SocketAck>(socket, 'chat:leave', {
      chatId: 'chat-not-joined',
    });
    expect(leaveAck.status).toBe('success');
  });

  it('emits an exception when joining a missing chat', async () => {
    const userA = await createUser(ws.ctx.prismaService);
    const { accessToken } = await ws.loginAndGetAccessToken(userA);

    const socket = ws.buildSocket(accessToken);
    await waitForConnect(socket);

    const exceptionPromise = waitForEvent<unknown>(socket, 'exception');
    socket.emit('chat:join', { chatId: 'missing-chat' });

    const exception = await exceptionPromise;
    expect(exception).toBeDefined();
  });

  it('emits an exception when joining a chat as a non-participant', async () => {
    const userA = await createUser(ws.ctx.prismaService);
    const userB = await createUser(ws.ctx.prismaService);
    const userC = await createUser(ws.ctx.prismaService);

    const { agent: agentA } = await ws.loginAndGetAccessToken(userA);
    const { accessToken: tokenC } = await ws.loginAndGetAccessToken(userC);

    const chat = await openPrivateChat(agentA, userB.id);

    const socketC = ws.buildSocket(tokenC);
    await waitForConnect(socketC);

    const exceptionPromise = waitForEvent<unknown>(socketC, 'exception');
    socketC.emit('chat:join', { chatId: chat.id });

    const exception = await exceptionPromise;
    expect(exception).toBeDefined();
    if (isRecord(exception)) {
      expect(exception.message).toBeDefined();
    }
  });

  it('delivers typing events even if the sender did not join the room', async () => {
    const userA = await createUser(ws.ctx.prismaService);
    const userB = await createUser(ws.ctx.prismaService);

    const { agent: agentA, accessToken: tokenA } =
      await ws.loginAndGetAccessToken(userA);
    const { accessToken: tokenB } = await ws.loginAndGetAccessToken(userB);

    const chat = await openPrivateChat(agentA, userB.id);

    const socketA = ws.buildSocket(tokenA);
    const socketB = ws.buildSocket(tokenB);

    await Promise.all([waitForConnect(socketA), waitForConnect(socketB)]);

    const joinB = await emitWithAck<SocketAck>(socketB, 'chat:join', {
      chatId: chat.id,
    });
    expect(joinB.status).toBe('success');

    const typingEventPromise = waitForEvent<{
      chatId: string;
      userId: string;
      isTyping: boolean;
    }>(socketB, 'chat:typing');

    const typingAck = await emitWithAck<SocketAck>(socketA, 'chat:typing', {
      chatId: chat.id,
      isTyping: true,
    });
    expect(typingAck.status).toBe('success');

    const typingEvent = await typingEventPromise;
    expect(typingEvent.chatId).toBe(chat.id);
    expect(typingEvent.userId).toBe(userA.id);
  });

  it('does not broadcast typing after the recipient leaves', async () => {
    const userA = await createUser(ws.ctx.prismaService);
    const userB = await createUser(ws.ctx.prismaService);

    const { agent: agentA, accessToken: tokenA } =
      await ws.loginAndGetAccessToken(userA);
    const { accessToken: tokenB } = await ws.loginAndGetAccessToken(userB);

    const chat = await openPrivateChat(agentA, userB.id);

    const socketA = ws.buildSocket(tokenA);
    const socketB = ws.buildSocket(tokenB);

    await Promise.all([waitForConnect(socketA), waitForConnect(socketB)]);

    await emitWithAck<SocketAck>(socketA, 'chat:join', { chatId: chat.id });
    await emitWithAck<SocketAck>(socketB, 'chat:join', { chatId: chat.id });

    await emitWithAck<SocketAck>(socketB, 'chat:leave', { chatId: chat.id });

    const noTypingPromise = waitForNoEvent(socketB, 'chat:typing');

    await emitWithAck<SocketAck>(socketA, 'chat:typing', {
      chatId: chat.id,
      isTyping: true,
    });

    await noTypingPromise;
  });

  it('handles disconnects while sockets are in rooms', async () => {
    const userA = await createUser(ws.ctx.prismaService);
    const userB = await createUser(ws.ctx.prismaService);

    const { agent: agentA, accessToken: tokenA } =
      await ws.loginAndGetAccessToken(userA);
    const { accessToken: tokenB } = await ws.loginAndGetAccessToken(userB);

    const chat = await openPrivateChat(agentA, userB.id);

    const socketA = ws.buildSocket(tokenA);
    const socketB = ws.buildSocket(tokenB);

    await Promise.all([waitForConnect(socketA), waitForConnect(socketB)]);

    await emitWithAck<SocketAck>(socketB, 'chat:join', { chatId: chat.id });

    const disconnectPromise = waitForDisconnect(socketB);
    socketB.disconnect();
    await disconnectPromise;

    const noTypingPromise = waitForNoEvent(socketB, 'chat:typing');
    await emitWithAck<SocketAck>(socketA, 'chat:typing', {
      chatId: chat.id,
      isTyping: true,
    });
    await noTypingPromise;
  });

  it('handles race between join and typing', async () => {
    const userA = await createUser(ws.ctx.prismaService);
    const userB = await createUser(ws.ctx.prismaService);

    const { agent: agentA, accessToken: tokenA } =
      await ws.loginAndGetAccessToken(userA);
    const { accessToken: tokenB } = await ws.loginAndGetAccessToken(userB);

    const chat = await openPrivateChat(agentA, userB.id);

    const socketA = ws.buildSocket(tokenA);
    const socketB = ws.buildSocket(tokenB);

    await Promise.all([waitForConnect(socketA), waitForConnect(socketB)]);

    await emitWithAck<SocketAck>(socketB, 'chat:join', { chatId: chat.id });

    const typingEventPromise = collectEvents<{
      chatId: string;
      userId: string;
      isTyping: boolean;
    }>(socketB, 'chat:typing', 1);

    const [joinAck, typingAck] = await Promise.all([
      emitWithAck<SocketAck>(socketA, 'chat:join', { chatId: chat.id }),
      emitWithAck<SocketAck>(socketA, 'chat:typing', {
        chatId: chat.id,
        isTyping: true,
      }),
    ]);

    expect(joinAck.status).toBe('success');
    expect(typingAck.status).toBe('success');

    const [typingEvent] = await typingEventPromise;
    expect(typingEvent.chatId).toBe(chat.id);
    expect(typingEvent.userId).toBe(userA.id);
  });
});
