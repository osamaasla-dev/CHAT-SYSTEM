import type { AddressInfo } from 'net';
import request from 'supertest';
import { io, type Socket } from 'socket.io-client';
import {
  buildLoginPayload,
  extractCookieValue,
  type TestUser,
} from 'src/auth/__tests__/utils';
import {
  createMessagesTestContext,
  type MessagesTestContext,
  type TestAgent,
} from 'src/messages/__tests__/utils';

export type SocketAck = {
  status: 'success' | 'error';
  message?: string;
};

export type WsTestContext = {
  ctx: MessagesTestContext;
  baseUrl: string;
  sockets: Socket[];
  buildSocket: (accessToken?: string) => Socket;
  loginAndGetAccessToken: (
    user: TestUser,
  ) => Promise<{ agent: TestAgent; accessToken: string }>;
  cleanupSockets: () => void;
  cleanup: () => void;
  close: () => Promise<void>;
};

export const createWsTestContext = async (): Promise<WsTestContext> => {
  const ctx = await createMessagesTestContext();
  await ctx.app.listen(0);
  const address = ctx.app.getHttpServer().address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${address.port}`;
  const sockets: Socket[] = [];

  const cleanupSockets = () => {
    sockets.forEach((socket) => {
      socket.removeAllListeners();
      if (socket.connected) {
        socket.disconnect();
      } else {
        socket.close();
      }
    });
    sockets.length = 0;
  };

  const buildSocket = (accessToken?: string) => {
    const socket = io(baseUrl, {
      transports: ['websocket'],
      reconnection: false,
      forceNew: true,
      extraHeaders: accessToken
        ? { Cookie: `access_token=${accessToken}` }
        : undefined,
    });
    sockets.push(socket);
    return socket;
  };

  const loginAndGetAccessToken = async (user: TestUser) => {
    const agent = request.agent(ctx.app.getHttpServer());
    ctx.resetLastMfaCode();

    await agent.post('/auth/login').send(buildLoginPayload(user)).expect(201);
    await agent.post('/auth/mfa/challenge').expect(201);

    const code = ctx.getLastMfaCode();
    if (!code) {
      throw new Error('Missing MFA code');
    }

    const verifyResponse = await agent
      .post('/auth/mfa/verify')
      .send({ code })
      .expect(201);

    const accessToken = extractCookieValue(
      verifyResponse.headers['set-cookie'],
      'access_token',
    );

    if (!accessToken) {
      throw new Error('Missing access token');
    }

    return { agent, accessToken };
  };

  const cleanup = () => {
    cleanupSockets();
    ctx.cleanup();
  };

  const close = async () => {
    cleanupSockets();
    await ctx.close();
  };

  return {
    ctx,
    baseUrl,
    sockets,
    buildSocket,
    loginAndGetAccessToken,
    cleanupSockets,
    cleanup,
    close,
  };
};

export const waitForConnect = (socket: Socket, timeoutMs = 2000) =>
  new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error('Socket connect timeout'));
    }, timeoutMs);

    socket.once('connect', () => {
      clearTimeout(timer);
      resolve();
    });

    socket.once('connect_error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
  });

export const waitForConnectError = (socket: Socket, timeoutMs = 2000) =>
  new Promise<Error>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error('Expected connect_error'));
    }, timeoutMs);

    socket.once('connect_error', (err) => {
      clearTimeout(timer);
      resolve(err);
    });

    socket.once('connect', () => {
      clearTimeout(timer);
      reject(new Error('Unexpected socket connection'));
    });
  });

export const waitForDisconnect = (socket: Socket, timeoutMs = 2000) =>
  new Promise<string>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error('Disconnect timeout'));
    }, timeoutMs);

    socket.once('disconnect', (reason: string) => {
      clearTimeout(timer);
      resolve(reason);
    });
  });

export const waitForEvent = <T>(
  socket: Socket,
  event: string,
  timeoutMs = 2000,
) =>
  new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`Timeout waiting for ${event}`));
    }, timeoutMs);

    socket.once(event, (payload: T) => {
      clearTimeout(timer);
      resolve(payload);
    });
  });

export const waitForNoEvent = (
  socket: Socket,
  event: string,
  timeoutMs = 400,
) =>
  new Promise<void>((resolve, reject) => {
    const handler = () => {
      cleanup();
      reject(new Error(`Unexpected ${event} event`));
    };

    const cleanup = () => {
      socket.off(event, handler);
      clearTimeout(timer);
    };

    const timer = setTimeout(() => {
      cleanup();
      resolve();
    }, timeoutMs);

    socket.on(event, handler);
  });

export const collectEvents = <T>(
  socket: Socket,
  event: string,
  count: number,
  timeoutMs = 2000,
) =>
  new Promise<T[]>((resolve, reject) => {
    const items: T[] = [];
    const timer = setTimeout(() => {
      cleanup();
      reject(new Error(`Timeout waiting for ${count} ${event} events`));
    }, timeoutMs);

    const handler = (payload: T) => {
      items.push(payload);
      if (items.length >= count) {
        cleanup();
        resolve(items);
      }
    };

    const cleanup = () => {
      socket.off(event, handler);
      clearTimeout(timer);
    };

    socket.on(event, handler);
  });

export const emitWithAck = <T>(
  socket: Socket,
  event: string,
  payload: Record<string, unknown>,
  timeoutMs = 2000,
) =>
  new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`Ack timeout for ${event}`));
    }, timeoutMs);

    socket.emit(event, payload, (response: T) => {
      clearTimeout(timer);
      resolve(response);
    });
  });
