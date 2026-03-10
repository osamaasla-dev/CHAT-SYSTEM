/* eslint-disable no-console */
require('dotenv/config');

const { createHash } = require('crypto');
const bcrypt = require('bcrypt');
const { Redis } = require('@upstash/redis');
const { PrismaClient, UserStatus } = require('@prisma/client');
const { PrismaBetterSqlite3 } = require('@prisma/adapter-better-sqlite3');

const BASE_URL = (process.env.BACKEND_URL || 'http://localhost:4000').replace(
  /\/$/,
  '',
);
const DATABASE_URL = process.env.DATABASE_URL || 'file:./dev.db';
const REDIS_URL = process.env.UPSTASH_REDIS_REST_URL;
const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;
const TEST_PASSWORD = 'Aa1!aaaa';

if (!REDIS_URL || !REDIS_TOKEN) {
  throw new Error('UPSTASH_REDIS_REST_URL/UPSTASH_REDIS_REST_TOKEN are required');
}

const redis = new Redis({
  url: REDIS_URL,
  token: REDIS_TOKEN,
});

const prisma = new PrismaClient({
  adapter: new PrismaBetterSqlite3({ url: DATABASE_URL }),
});

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function sha256(value) {
  return createHash('sha256').update(value).digest('hex');
}

function parseJsonSafe(value) {
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

function getSetCookieHeaders(response) {
  if (typeof response.headers.getSetCookie === 'function') {
    return response.headers.getSetCookie();
  }

  const single = response.headers.get('set-cookie');
  return single ? [single] : [];
}

function applySetCookies(jar, setCookieHeaders) {
  for (const cookieHeader of setCookieHeaders) {
    const [cookiePair] = cookieHeader.split(';');
    const separatorIndex = cookiePair.indexOf('=');
    if (separatorIndex <= 0) {
      continue;
    }

    const key = cookiePair.slice(0, separatorIndex).trim();
    const value = cookiePair.slice(separatorIndex + 1).trim();
    if (!key) {
      continue;
    }

    jar[key] = value;
  }
}

function buildCookieHeader(jar) {
  const pairs = Object.entries(jar).map(([key, value]) => `${key}=${value}`);
  return pairs.join('; ');
}

async function httpRequest(method, path, options = {}) {
  const { jar, body, expectedStatus } = options;
  const headers = {};

  if (jar && Object.keys(jar).length > 0) {
    headers.cookie = buildCookieHeader(jar);
  }

  let payload;
  if (body !== undefined) {
    payload = JSON.stringify(body);
    headers['content-type'] = 'application/json';
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: payload,
  });

  if (jar) {
    applySetCookies(jar, getSetCookieHeaders(response));
  }

  const text = await response.text();
  const rawData = parseJsonSafe(text);
  const data =
    rawData &&
    typeof rawData === 'object' &&
    !Array.isArray(rawData) &&
    Object.prototype.hasOwnProperty.call(rawData, 'data')
      ? rawData.data
      : rawData;
  const status = response.status;
  const expected = Array.isArray(expectedStatus)
    ? expectedStatus
    : expectedStatus
      ? [expectedStatus]
      : null;

  if (expected && !expected.includes(status)) {
    throw new Error(
      `Unexpected HTTP ${status} for ${method} ${path}: ${text || '<empty>'}`,
    );
  }

  return {
    status,
    text,
    data,
    rawData,
    headers: response.headers,
  };
}

function decodeJwtPayload(token) {
  const parts = token.split('.');
  if (parts.length < 2) {
    throw new Error('Invalid JWT format');
  }

  const payloadSegment = parts[1].replace(/-/g, '+').replace(/_/g, '/');
  const padded = payloadSegment + '='.repeat((4 - (payloadSegment.length % 4)) % 4);
  const payloadJson = Buffer.from(padded, 'base64').toString('utf8');
  const payload = parseJsonSafe(payloadJson);
  if (!payload) {
    throw new Error('Failed to decode JWT payload');
  }

  return payload;
}

async function bruteForceMfaCode(codeDigest) {
  for (let i = 0; i <= 999999; i += 1) {
    const code = i.toString().padStart(6, '0');
    if (sha256(code) === codeDigest) {
      return code;
    }
  }

  throw new Error('Failed to resolve MFA code from codeDigest');
}

async function ensureSmokeUsers() {
  async function createUser({ name, username, email }) {
    const passwordHash = await bcrypt.hash(TEST_PASSWORD, 10);
    const now = new Date();
    return prisma.user.create({
      data: {
        name,
        username,
        email,
        password: passwordHash,
        status: UserStatus.ACTIVE,
        emailVerifiedAt: now,
      },
      select: { id: true, email: true, username: true },
    });
  }

  const runSuffix = `${Date.now()}${Math.floor(Math.random() * 10000)}`;
  const userA = await createUser({
    name: 'Smoke User A',
    username: `smoke_user_a_${runSuffix}`,
    email: `smoke.a.${runSuffix}@example.com`,
  });
  const userB = await createUser({
    name: 'Smoke User B',
    username: `smoke_user_b_${runSuffix}`,
    email: `smoke.b.${runSuffix}@example.com`,
  });

  return { userA, userB };
}

async function loginWithMfa(email) {
  const jar = {};

  const loginResponse = await httpRequest('POST', '/auth/login', {
    jar,
    body: {
      email,
      password: TEST_PASSWORD,
    },
    expectedStatus: [200, 201],
  });

  if (!loginResponse.data?.mfa_required) {
    throw new Error(`Expected mfa_required=true for ${email}`);
  }

  await httpRequest('POST', '/auth/mfa/challenge', {
    jar,
    expectedStatus: [200, 201],
  });

  const mfaToken = jar.mfa_token;
  if (!mfaToken) {
    throw new Error(`MFA token cookie missing for ${email}`);
  }

  const challengeDigest = sha256(mfaToken);
  const challengeKey = `mfa:challenge:${challengeDigest}`;
  const challengeRecord = await redis.get(challengeKey);
  const challenge =
    typeof challengeRecord === 'string'
      ? parseJsonSafe(challengeRecord)
      : challengeRecord;

  if (!challenge || !challenge.codeDigest) {
    throw new Error(`Failed to load MFA challenge record for ${email}`);
  }

  const mfaCode = await bruteForceMfaCode(challenge.codeDigest);

  await httpRequest('POST', '/auth/mfa/verify', {
    jar,
    body: { code: mfaCode },
    expectedStatus: [200, 201],
  });

  const introspect = await httpRequest('POST', '/auth/token/introspect', {
    jar,
    body: {},
    expectedStatus: 201,
  });

  return {
    jar,
    introspect: introspect.data,
  };
}

class PollingSocketClient {
  constructor(cookieJar) {
    this.cookieJar = cookieJar;
    this.sid = null;
    this.socketId = null;
    this.nextAckId = 1;
  }

  get cookieHeader() {
    return buildCookieHeader(this.cookieJar);
  }

  get handshakeUrl() {
    return `${BASE_URL}/socket.io/?EIO=4&transport=polling&t=${Date.now()}`;
  }

  get sessionUrl() {
    if (!this.sid) {
      throw new Error('Socket polling sid is not initialized');
    }

    return `${BASE_URL}/socket.io/?EIO=4&transport=polling&sid=${this.sid}&t=${Date.now()}`;
  }

  async open() {
    const response = await fetch(this.handshakeUrl, {
      method: 'GET',
      headers: {
        cookie: this.cookieHeader,
      },
    });

    if (response.status !== 200) {
      throw new Error(`Socket handshake failed with HTTP ${response.status}`);
    }

    const payload = await response.text();
    if (!payload.startsWith('0')) {
      throw new Error(`Unexpected socket handshake payload: ${payload}`);
    }

    const handshake = parseJsonSafe(payload.slice(1));
    if (!handshake?.sid) {
      throw new Error(`Socket handshake sid missing: ${payload}`);
    }

    this.sid = handshake.sid;

    await this.post('40');
    const packets = await this.pollPackets();
    const connectPacket = packets.find((packet) => packet.kind === 'connect');
    const assignedSocketId = connectPacket?.data?.sid;
    if (typeof assignedSocketId === 'string' && assignedSocketId.trim()) {
      this.socketId = assignedSocketId.trim();
    }
  }

  async post(payload) {
    const response = await fetch(this.sessionUrl, {
      method: 'POST',
      headers: {
        cookie: this.cookieHeader,
        'content-type': 'text/plain;charset=UTF-8',
      },
      body: payload,
    });

    if (response.status !== 200) {
      const text = await response.text();
      throw new Error(`Socket POST failed ${response.status}: ${text}`);
    }
  }

  async pollPackets() {
    const response = await fetch(this.sessionUrl, {
      method: 'GET',
      headers: {
        cookie: this.cookieHeader,
      },
    });

    if (response.status !== 200) {
      const text = await response.text();
      throw new Error(`Socket poll failed ${response.status}: ${text}`);
    }

    const payload = await response.text();
    if (!payload) {
      return [];
    }

    const enginePackets = payload.split('\u001e').filter(Boolean);
    const parsed = [];
    for (const packet of enginePackets) {
      const decoded = this.decodeEnginePacket(packet);
      if (decoded) {
        parsed.push(decoded);
      }
    }

    return parsed;
  }

  decodeEnginePacket(packet) {
    const engineType = packet[0];
    const enginePayload = packet.slice(1);

    if (engineType === '1') {
      return { kind: 'close' };
    }

    if (engineType === '2') {
      return { kind: 'ping' };
    }

    if (engineType !== '4') {
      return null;
    }

    const socketType = enginePayload[0];
    const rest = enginePayload.slice(1);

    if (socketType === '0') {
      return { kind: 'connect', data: rest ? parseJsonSafe(rest) : null };
    }

    if (socketType === '2') {
      const match = rest.match(/^(\d+)(\[.*)$/s);
      const ackId = match ? Number(match[1]) : null;
      const eventPayload = match ? match[2] : rest;
      const parsed = parseJsonSafe(eventPayload);
      if (!Array.isArray(parsed)) {
        return { kind: 'event', event: null, data: parsed, ackId };
      }

      return {
        kind: 'event',
        event: parsed[0] ?? null,
        data: parsed[1],
        ackId,
      };
    }

    if (socketType === '3') {
      const match = rest.match(/^(\d+)(.*)$/s);
      if (!match) {
        return { kind: 'ack', ackId: null, data: null };
      }

      const ackId = Number(match[1]);
      const args = match[2] ? parseJsonSafe(match[2]) : null;
      return { kind: 'ack', ackId, data: args };
    }

    return { kind: 'raw', type: socketType, data: rest };
  }

  async emitWithAck(eventName, data, timeoutMs = 5000) {
    const ackId = this.nextAckId++;
    const payload =
      data === undefined
        ? `42${ackId}${JSON.stringify([eventName])}`
        : `42${ackId}${JSON.stringify([eventName, data])}`;
    await this.post(payload);

    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
      const packets = await this.pollPackets();
      for (const packet of packets) {
        if (packet.kind === 'ack' && packet.ackId === ackId) {
          const args = Array.isArray(packet.data) ? packet.data : [];
          return args[0] ?? null;
        }
      }
    }

    throw new Error(`Socket ack timeout for event "${eventName}"`);
  }

  async waitForEvent(eventName, timeoutMs = 5000) {
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
      const packets = await this.pollPackets();
      for (const packet of packets) {
        if (packet.kind === 'event' && packet.event === eventName) {
          return packet.data;
        }

        if (packet.kind === 'close') {
          return { closed: true };
        }
      }
    }

    throw new Error(`Socket event timeout for "${eventName}"`);
  }
}

async function expectUnauthorized(method, path, jar, body) {
  const response = await httpRequest(method, path, {
    jar,
    body,
    expectedStatus: 401,
  });
  return response.status === 401;
}

async function run() {
  const report = [];
  const mark = (step, details) => {
    report.push({ step, details });
    console.log(`[PASS] ${step}${details ? ` -> ${details}` : ''}`);
  };

  console.log('Preparing smoke users...');
  const { userA, userB } = await ensureSmokeUsers();
  mark('bootstrap users', `${userA.id}, ${userB.id}`);

  console.log('Authenticating user A and user B...');
  const userA1 = await loginWithMfa(userA.email);
  const userB1 = await loginWithMfa(userB.email);
  mark('auth/mfa login', `userA=${userA1.introspect.user.id}, userB=${userB1.introspect.user.id}`);

  await httpRequest('POST', '/auth/refresh', {
    jar: userA1.jar,
    body: {},
    expectedStatus: [200, 201],
  });
  mark('auth refresh', 'userA');

  const userA2 = await loginWithMfa(userA.email);
  mark('second session login', 'userA session2');

  const session2AccessToken = userA2.jar.access_token;
  const session2Payload = decodeJwtPayload(session2AccessToken);
  const session2Id = session2Payload.sessionId;
  if (!session2Id) {
    throw new Error('sessionId missing in second access token');
  }

  await httpRequest('POST', `/auth/sessions/${session2Id}/revoke`, {
    jar: userA1.jar,
    expectedStatus: [200, 201],
  });
  mark('session revoke', `revoked=${session2Id}`);

  await expectUnauthorized('POST', '/auth/token/introspect', userA2.jar, {});
  mark('revoked session rejected', 'introspect=401');

  const privateChatResponse = await httpRequest(
    'GET',
    `/chats/private/${userB.id}`,
    {
      jar: userA1.jar,
      expectedStatus: 200,
    },
  );
  const chatId = privateChatResponse.data?.id;
  if (!chatId) {
    throw new Error('chatId missing in private chat response');
  }
  mark('open private chat', chatId);

  await httpRequest('GET', '/chats', {
    jar: userA1.jar,
    expectedStatus: 200,
  });
  await httpRequest('GET', '/chats', {
    jar: userB1.jar,
    expectedStatus: 200,
  });
  mark('get chats list', 'userA + userB');

  await httpRequest('PATCH', `/chats/${chatId}/notifications`, {
    jar: userA1.jar,
    body: { mute: true, muteForever: true },
    expectedStatus: [200, 201],
  });
  await httpRequest('PATCH', `/chats/${chatId}/notifications`, {
    jar: userA1.jar,
    body: { mute: false },
    expectedStatus: [200, 201],
  });
  mark('chat mute/unmute', chatId);

  const socketA = new PollingSocketClient(userA1.jar);
  const socketB = new PollingSocketClient(userB1.jar);
  await socketA.open();
  await socketB.open();
  mark('socket authenticated connect', 'userA + userB');

  const presenceSubscribeAck = await socketA.emitWithAck(
    'chat:presence:subscribe',
    { userId: userB.id },
  );
  if (presenceSubscribeAck?.status !== 'success') {
    throw new Error(`presence subscribe failed: ${JSON.stringify(presenceSubscribeAck)}`);
  }
  mark('presence subscribe', 'success');

  await httpRequest('PATCH', '/settings/privacy', {
    jar: userB1.jar,
    body: { presenceVisibility: false },
    expectedStatus: [200, 204],
  });

  const hiddenPresenceAck = await socketA.emitWithAck('chat:presence:subscribe', {
    userId: userB.id,
  });
  if (hiddenPresenceAck?.message !== 'presence_hidden') {
    throw new Error(`expected presence_hidden, got ${JSON.stringify(hiddenPresenceAck)}`);
  }
  mark('presence privacy enforcement', 'presence_hidden');

  await httpRequest('PATCH', '/settings/privacy', {
    jar: userB1.jar,
    body: { presenceVisibility: true },
    expectedStatus: [200, 204],
  });

  const joinAckA = await socketA.emitWithAck('chat:join', { chatId });
  const joinAckB = await socketB.emitWithAck('chat:join', { chatId });
  if (joinAckA?.status !== 'success' || joinAckB?.status !== 'success') {
    throw new Error('chat:join failed');
  }
  mark('chat join via socket', chatId);

  const typingAck = await socketA.emitWithAck('chat:typing', {
    chatId,
    isTyping: true,
  });
  if (typingAck?.status !== 'success') {
    throw new Error(`chat:typing ack failed: ${JSON.stringify(typingAck)}`);
  }

  const typingEvent = await socketB.waitForEvent('chat:typing');
  if (!typingEvent || typingEvent.chatId !== chatId || typingEvent.isTyping !== true) {
    throw new Error(`chat:typing event mismatch: ${JSON.stringify(typingEvent)}`);
  }
  mark('typing realtime', `chat:${chatId}`);

  const clientMessageId = `smoke-${Date.now()}`;
  const createMessageResponse = await httpRequest('POST', '/messages', {
    jar: userA1.jar,
    body: {
      chatId,
      content: 'hello from smoke',
      clientMessageId,
    },
    expectedStatus: [200, 201],
  });

  const createdMessage = createMessageResponse.data?.message;
  if (!createdMessage?.id) {
    throw new Error('create message response missing message.id');
  }
  mark('message create', createdMessage.id);

  const createMessageReplay = await httpRequest('POST', '/messages', {
    jar: userA1.jar,
    body: {
      chatId,
      content: 'hello from smoke',
      clientMessageId,
    },
    expectedStatus: [200, 201],
  });
  if (createMessageReplay.data?.message?.id !== createdMessage.id) {
    throw new Error('clientMessageId idempotency failed');
  }
  mark('message idempotency (clientMessageId)', createdMessage.id);

  const messagesForB = await httpRequest('GET', `/messages/${chatId}`, {
    jar: userB1.jar,
    expectedStatus: 200,
  });
  const bMessage = messagesForB.data?.items?.find((item) => item.id === createdMessage.id);
  if (!bMessage) {
    throw new Error('receiver message list missing created message');
  }
  mark('message get', 'receiver can fetch');

  const seenAck = await socketB.emitWithAck('message:seen', { chatId });
  if (seenAck?.status !== 'success') {
    throw new Error(`message:seen ack failed: ${JSON.stringify(seenAck)}`);
  }
  mark('message seen via socket', `updated=${seenAck.data?.updatedCount ?? 0}`);

  const syncDeliveredAck = await socketB.emitWithAck('message:sync-delivered');
  if (syncDeliveredAck?.status !== 'success') {
    throw new Error(`message:sync-delivered ack failed: ${JSON.stringify(syncDeliveredAck)}`);
  }
  mark('message sync-delivered via socket', `updated=${syncDeliveredAck.data?.updatedCount ?? 0}`);

  await httpRequest('PATCH', '/settings/privacy', {
    jar: userB1.jar,
    body: { readReceiptsVisibility: false },
    expectedStatus: [200, 204],
  });

  const readReceiptOffMessage = await httpRequest('POST', '/messages', {
    jar: userA1.jar,
    body: {
      chatId,
      content: 'receipt visibility off check',
      clientMessageId: `smoke-off-${Date.now()}`,
    },
    expectedStatus: [200, 201],
  });

  const offTicks = readReceiptOffMessage.data?.message?.ticks;
  if (!offTicks || offTicks.visibleTicks !== 2 || offTicks.isBlue !== false) {
    throw new Error(`unexpected ticks with readReceipts off: ${JSON.stringify(offTicks)}`);
  }
  mark('read receipts privacy effect', 'double gray when disabled');

  const editResponse = await httpRequest('PATCH', `/messages/${createdMessage.id}`, {
    jar: userA1.jar,
    body: { content: 'hello from smoke (edited)' },
    expectedStatus: [200, 201],
  });
  if (editResponse.data?.messageId !== createdMessage.id) {
    throw new Error('edit message failed');
  }
  mark('message edit', createdMessage.id);

  const reactionAdd = await httpRequest(
    'POST',
    `/messages/${createdMessage.id}/reactions`,
    {
      jar: userB1.jar,
      body: { emoji: '😀' },
      expectedStatus: [200, 201],
    },
  );
  if (reactionAdd.data?.action !== 'ADDED') {
    throw new Error(`reaction add failed: ${JSON.stringify(reactionAdd.data)}`);
  }

  const reactionRemove = await httpRequest(
    'POST',
    `/messages/${createdMessage.id}/reactions`,
    {
      jar: userB1.jar,
      body: { emoji: '😀' },
      expectedStatus: [200, 201],
    },
  );
  if (reactionRemove.data?.action !== 'REMOVED') {
    throw new Error(`reaction remove failed: ${JSON.stringify(reactionRemove.data)}`);
  }
  mark('message reactions toggle', createdMessage.id);

  await httpRequest('DELETE', `/messages/${createdMessage.id}`, {
    jar: userA1.jar,
    expectedStatus: [200, 201],
  });
  const afterDelete = await httpRequest('GET', `/messages/${chatId}`, {
    jar: userA1.jar,
    expectedStatus: 200,
  });
  const deletedMessage = afterDelete.data?.items?.find((item) => item.id === createdMessage.id);
  if (!deletedMessage?.isDeleted || deletedMessage.content !== null) {
    throw new Error('deleted message projection mismatch');
  }
  mark('message delete soft + null content projection', createdMessage.id);

  await httpRequest('PATCH', `/chats/${chatId}/clear`, {
    jar: userA1.jar,
    expectedStatus: [200, 201],
  });
  await httpRequest('DELETE', `/chats/${chatId}`, {
    jar: userA1.jar,
    expectedStatus: [200, 201],
  });
  mark('chat clear + delete', chatId);

  const socketAReplacement = new PollingSocketClient(userA1.jar);
  const userA1SessionId = decodeJwtPayload(userA1.jar.access_token).sessionId;
  const presenceSessionKey = `presence:session:${userA1SessionId}`;
  const previousSessionSocketId = await redis.get(presenceSessionKey);

  await socketAReplacement.open();
  await sleep(2000);
  const currentSessionSocketId = await redis.get(presenceSessionKey);
  const hasReboundSessionSocket =
    typeof previousSessionSocketId === 'string' &&
    typeof currentSessionSocketId === 'string' &&
    previousSessionSocketId !== currentSessionSocketId;

  let forcedEventObserved = false;
  try {
    const forcedPacket = await socketA.waitForEvent('forced_disconect', 4000);
    forcedEventObserved = Boolean(forcedPacket);
  } catch {
    forcedEventObserved = false;
  }

  if (!forcedEventObserved && !hasReboundSessionSocket) {
    throw new Error(
      `forced disconnect not observed and session socket key did not rebind (prev=${String(
        previousSessionSocketId,
      )}, current=${String(currentSessionSocketId)}, oldSocketId=${String(
        socketA.socketId,
      )}, replacementSocketId=${String(socketAReplacement.socketId)})`,
    );
  }
  mark(
    'forced disconnect on second socket',
    forcedEventObserved
      ? 'forced_disconect observed'
      : 'verified via presence:session socket rebind',
  );

  const leaveAckB = await socketB.emitWithAck('chat:leave', { chatId });
  if (leaveAckB?.status !== 'success') {
    throw new Error(`chat:leave failed: ${JSON.stringify(leaveAckB)}`);
  }
  mark('chat leave via socket', chatId);

  await httpRequest('POST', '/auth/logout', {
    jar: userA1.jar,
    expectedStatus: [200, 201],
  });
  await httpRequest('POST', '/auth/logout/all', {
    jar: userB1.jar,
    expectedStatus: [200, 201, 204],
  });
  mark('logout + logout all', 'userA/userB');

  await expectUnauthorized('POST', '/auth/token/introspect', userA1.jar, {});
  await expectUnauthorized('POST', '/auth/token/introspect', userB1.jar, {});
  mark('introspect denied after logout', '401 for both users');

  await httpRequest('PATCH', '/settings/privacy', {
    jar: userB1.jar,
    body: { readReceiptsVisibility: true, presenceVisibility: true },
    expectedStatus: [401, 200, 204],
  });

  console.log('\nStep 3 smoke completed successfully.\n');
  console.log(JSON.stringify(report, null, 2));
}

run()
  .catch((error) => {
    console.error('\nStep 3 smoke failed.');
    console.error(error instanceof Error ? error.stack : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
