import {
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

type ReceiptAck =
  | {
      status: 'success';
      data: {
        updatedCount: number;
        messageIds: string[];
      };
    }
  | {
      status: 'error';
      message: string;
    };

type ReceiptUpdatePayload = {
  chatId: string;
  messageIds: string[];
  ticks: {
    visibleTicks: 1 | 2;
    isBlue: boolean;
  };
};

type WsSocket = ReturnType<WsTestContext['buildSocket']>;

const expectSuccessAck = (ack: ReceiptAck) => {
  expect(ack.status).toBe('success');
  if (ack.status !== 'success') {
    throw new Error(`Expected success ack but got ${ack.status}`);
  }
  return ack.data;
};

const expectErrorAck = (ack: SocketAck, message: string) => {
  expect(ack.status).toBe('error');
  expect(ack.message).toBe(message);
};

describe('WebSocket Receipts (e2e)', () => {
  let ws: WsTestContext;

  const waitForReceiptUpdate = (socket: WsSocket) =>
    waitForEvent<ReceiptUpdatePayload>(socket, 'message:receipt:update');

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

  it('syncs delivered receipts and broadcasts updates to all sender sockets', async () => {
    const userA = await createUser(ws.ctx.prismaService);
    const userB = await createUser(ws.ctx.prismaService);
    const userC = await createUser(ws.ctx.prismaService);

    const { agent: agentA, accessToken: tokenA1 } =
      await ws.loginAndGetAccessToken(userA);
    const { accessToken: tokenA2 } = await ws.loginAndGetAccessToken(userA);
    const { agent: agentC, accessToken: tokenC } =
      await ws.loginAndGetAccessToken(userC);
    const { accessToken: tokenB } = await ws.loginAndGetAccessToken(userB);

    const socketA1 = ws.buildSocket(tokenA1);
    const socketA2 = ws.buildSocket(tokenA2);
    const socketB = ws.buildSocket(tokenB);
    const socketC = ws.buildSocket(tokenC);

    await Promise.all([
      waitForConnect(socketA1),
      waitForConnect(socketA2),
      waitForConnect(socketB),
      waitForConnect(socketC),
    ]);

    const chatAB = await openPrivateChat(agentA, userB.id);
    const chatCB = await openPrivateChat(agentC, userB.id);

    const messageAB = await createMessage({
      agent: agentA,
      chatId: chatAB.id,
      content: 'from A',
    });
    const messageCB = await createMessage({
      agent: agentC,
      chatId: chatCB.id,
      content: 'from C',
    });

    await ws.ctx.prismaService.messageReceipt.updateMany({
      where: {
        userId: userB.id,
        messageId: { in: [messageAB.id, messageCB.id] },
      },
      data: {
        deliveredAt: null,
        seenAt: null,
      },
    });

    const updateA1Promise = waitForReceiptUpdate(socketA1);
    const updateA2Promise = waitForReceiptUpdate(socketA2);
    const updateCPromise = waitForReceiptUpdate(socketC);
    const noUpdateBPromise = waitForNoEvent(socketB, 'message:receipt:update');

    const ack = await emitWithAck<ReceiptAck>(
      socketB,
      'message:sync-delivered',
      {},
    );
    const data = expectSuccessAck(ack);
    expect(data.updatedCount).toBe(2);
    expect(data.messageIds).toEqual(
      expect.arrayContaining([messageAB.id, messageCB.id]),
    );

    const [updateA1, updateA2, updateC] = await Promise.all([
      updateA1Promise,
      updateA2Promise,
      updateCPromise,
    ]);

    expect(updateA1.chatId).toBe(chatAB.id);
    expect(updateA1.messageIds).toEqual(expect.arrayContaining([messageAB.id]));
    expect(updateA1.messageIds).not.toContain(messageCB.id);
    expect(updateA1.ticks.visibleTicks).toBe(2);
    expect(updateA1.ticks.isBlue).toBe(false);

    expect(updateA2.chatId).toBe(chatAB.id);
    expect(updateA2.messageIds).toEqual(expect.arrayContaining([messageAB.id]));
    expect(updateA2.messageIds).not.toContain(messageCB.id);

    expect(updateC.chatId).toBe(chatCB.id);
    expect(updateC.messageIds).toEqual(expect.arrayContaining([messageCB.id]));
    expect(updateC.messageIds).not.toContain(messageAB.id);
    expect(updateC.ticks.visibleTicks).toBe(2);
    expect(updateC.ticks.isBlue).toBe(false);

    await noUpdateBPromise;
  });

  it('returns zero updates when there are no pending deliveries', async () => {
    const userA = await createUser(ws.ctx.prismaService);
    const userB = await createUser(ws.ctx.prismaService);

    const { agent: agentA, accessToken: tokenA } =
      await ws.loginAndGetAccessToken(userA);
    const { accessToken: tokenB } = await ws.loginAndGetAccessToken(userB);

    const socketA = ws.buildSocket(tokenA);
    const socketB = ws.buildSocket(tokenB);

    await Promise.all([waitForConnect(socketA), waitForConnect(socketB)]);

    await openPrivateChat(agentA, userB.id);

    const noUpdatePromise = waitForNoEvent(socketA, 'message:receipt:update');

    const ack = await emitWithAck<ReceiptAck>(
      socketB,
      'message:sync-delivered',
      {},
    );
    const data = expectSuccessAck(ack);
    expect(data.updatedCount).toBe(0);
    expect(data.messageIds).toHaveLength(0);

    await noUpdatePromise;
  });

  it('marks messages as seen and broadcasts blue ticks to senders', async () => {
    const userA = await createUser(ws.ctx.prismaService);
    const userB = await createUser(ws.ctx.prismaService);

    const { agent: agentA, accessToken: tokenA } =
      await ws.loginAndGetAccessToken(userA);
    const { accessToken: tokenB } = await ws.loginAndGetAccessToken(userB);

    const socketA = ws.buildSocket(tokenA);
    const socketB = ws.buildSocket(tokenB);

    await Promise.all([waitForConnect(socketA), waitForConnect(socketB)]);

    const chat = await openPrivateChat(agentA, userB.id);
    const message = await createMessage({
      agent: agentA,
      chatId: chat.id,
      content: 'seen event',
    });

    const updatePromise = waitForReceiptUpdate(socketA);
    const noUpdateBPromise = waitForNoEvent(socketB, 'message:receipt:update');

    const ack = await emitWithAck<ReceiptAck>(socketB, 'message:seen', {
      chatId: chat.id,
    });
    const data = expectSuccessAck(ack);
    expect(data.updatedCount).toBeGreaterThanOrEqual(1);
    expect(data.messageIds).toEqual(expect.arrayContaining([message.id]));

    const update = await updatePromise;
    expect(update.chatId).toBe(chat.id);
    expect(update.messageIds).toEqual(expect.arrayContaining([message.id]));
    expect(update.ticks.visibleTicks).toBe(2);
    expect(update.ticks.isBlue).toBe(true);

    await noUpdateBPromise;
  });

  it('emits gray ticks when read receipts are disabled', async () => {
    const userA = await createUser(ws.ctx.prismaService);
    const userB = await createUser(ws.ctx.prismaService);

    await ws.ctx.prismaService.privacySettings.upsert({
      where: { userId: userB.id },
      update: {
        readReceiptsVisibility: false,
        readReceiptsVisibilityUpdatedAt: new Date(),
      },
      create: {
        userId: userB.id,
        readReceiptsVisibility: false,
        readReceiptsVisibilityUpdatedAt: new Date(),
      },
    });

    const { agent: agentA, accessToken: tokenA } =
      await ws.loginAndGetAccessToken(userA);
    const { accessToken: tokenB } = await ws.loginAndGetAccessToken(userB);

    const socketA = ws.buildSocket(tokenA);
    const socketB = ws.buildSocket(tokenB);

    await Promise.all([waitForConnect(socketA), waitForConnect(socketB)]);

    const chat = await openPrivateChat(agentA, userB.id);
    const message = await createMessage({
      agent: agentA,
      chatId: chat.id,
      content: 'gray ticks',
    });

    const updatePromise = waitForReceiptUpdate(socketA);

    const ack = await emitWithAck<ReceiptAck>(socketB, 'message:seen', {
      chatId: chat.id,
    });
    const data = expectSuccessAck(ack);
    expect(data.updatedCount).toBeGreaterThanOrEqual(1);
    expect(data.messageIds).toEqual(expect.arrayContaining([message.id]));

    const update = await updatePromise;
    expect(update.chatId).toBe(chat.id);
    expect(update.messageIds).toEqual(expect.arrayContaining([message.id]));
    expect(update.ticks.visibleTicks).toBe(2);
    expect(update.ticks.isBlue).toBe(false);
  });

  it('returns zero updates when there are no pending seen receipts', async () => {
    const userA = await createUser(ws.ctx.prismaService);
    const userB = await createUser(ws.ctx.prismaService);

    const { agent: agentA, accessToken: tokenA } =
      await ws.loginAndGetAccessToken(userA);
    const { agent: agentB, accessToken: tokenB } =
      await ws.loginAndGetAccessToken(userB);

    const socketA = ws.buildSocket(tokenA);
    const socketB = ws.buildSocket(tokenB);

    await Promise.all([waitForConnect(socketA), waitForConnect(socketB)]);

    const chat = await openPrivateChat(agentA, userB.id);
    await createMessage({
      agent: agentB,
      chatId: chat.id,
      content: 'self message',
    });

    const noUpdatePromise = waitForNoEvent(socketA, 'message:receipt:update');

    const ack = await emitWithAck<ReceiptAck>(socketB, 'message:seen', {
      chatId: chat.id,
    });
    const data = expectSuccessAck(ack);
    expect(data.updatedCount).toBe(0);
    expect(data.messageIds).toHaveLength(0);

    await noUpdatePromise;
  });

  it('returns validation errors for invalid seen payloads', async () => {
    const userA = await createUser(ws.ctx.prismaService);
    const { accessToken: tokenA } = await ws.loginAndGetAccessToken(userA);

    const socket = ws.buildSocket(tokenA);
    await waitForConnect(socket);

    const ack = await emitWithAck<SocketAck>(socket, 'message:seen', {
      chatId: '',
    });
    expectErrorAck(ack, 'chatId is required');
  });

  it('propagates non-participant errors for seen receipts', async () => {
    const userA = await createUser(ws.ctx.prismaService);
    const userB = await createUser(ws.ctx.prismaService);
    const userC = await createUser(ws.ctx.prismaService);

    const { agent: agentA } = await ws.loginAndGetAccessToken(userA);
    const { accessToken: tokenC } = await ws.loginAndGetAccessToken(userC);

    const chat = await openPrivateChat(agentA, userB.id);

    const socketC = ws.buildSocket(tokenC);
    await waitForConnect(socketC);

    const ack = await emitWithAck<SocketAck>(socketC, 'message:seen', {
      chatId: chat.id,
    });
    expectErrorAck(ack, 'NOT_CHAT_PARTICIPANT');
  });

  it('propagates blocked errors for seen receipts', async () => {
    const userA = await createUser(ws.ctx.prismaService);
    const userB = await createUser(ws.ctx.prismaService);

    const { agent: agentA } = await ws.loginAndGetAccessToken(userA);
    const { agent: agentB, accessToken: tokenB } =
      await ws.loginAndGetAccessToken(userB);

    const chat = await openPrivateChat(agentA, userB.id);
    await blockUser(agentB, userA.id);

    const socketB = ws.buildSocket(tokenB);
    await waitForConnect(socketB);

    const ack = await emitWithAck<SocketAck>(socketB, 'message:seen', {
      chatId: chat.id,
    });
    expectErrorAck(ack, 'BLOCKED');
  });
});
