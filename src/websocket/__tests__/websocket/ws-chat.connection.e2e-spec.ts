import {
  createWsTestContext,
  waitForConnect,
  waitForConnectError,
  waitForDisconnect,
  waitForEvent,
  type WsTestContext,
} from '../utils';
import { createUser } from 'src/messages/__tests__/utils';

describe('WebSocket Chat Connection (e2e)', () => {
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

  it('rejects unauthenticated socket connections', async () => {
    const socket = ws.buildSocket();
    const error = await waitForConnectError(socket);
    expect(error.message).toBe('UNAUTHORIZED');
  });

  it('connects with a valid access token', async () => {
    const userA = await createUser(ws.ctx.prismaService);
    const { accessToken } = await ws.loginAndGetAccessToken(userA);

    const socket = ws.buildSocket(accessToken);
    await waitForConnect(socket);
    expect(socket.connected).toBe(true);
  });

  it('allows reconnect after disconnect', async () => {
    const userA = await createUser(ws.ctx.prismaService);
    const { accessToken } = await ws.loginAndGetAccessToken(userA);

    const socket = ws.buildSocket(accessToken);
    await waitForConnect(socket);

    const disconnectPromise = waitForDisconnect(socket);
    socket.disconnect();
    await disconnectPromise;

    const socketReconnected = ws.buildSocket(accessToken);
    await waitForConnect(socketReconnected);
    expect(socketReconnected.connected).toBe(true);
  });

  it('forces disconnect when session is revoked', async () => {
    const userA = await createUser(ws.ctx.prismaService);
    const { agent, accessToken } = await ws.loginAndGetAccessToken(userA);

    const socket = ws.buildSocket(accessToken);
    await waitForConnect(socket);

    await agent.post('/auth/logout').expect(201);

    const unauthorizedPromise = waitForEvent<{ reason: string }>(
      socket,
      'unauthorized',
    );
    const disconnectPromise = waitForDisconnect(socket);

    socket.emit('chat:join', { chatId: 'any-chat' });

    const unauthorized = await unauthorizedPromise;
    expect(unauthorized.reason).toBe('SESSION_REVOKED');
    await disconnectPromise;
  });
});
