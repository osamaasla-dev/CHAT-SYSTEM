import { Test } from '@nestjs/testing';
import { ValidationPipe } from '@nestjs/common';
import { FastifyAdapter } from '@nestjs/platform-fastify';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import request from 'supertest';
import cookie from '@fastify/cookie';
import multipart from '@fastify/multipart';
import { AppModule } from 'src/app.module';
import { MailService } from 'src/mail/mail.service';
import { RedisService } from 'src/redis/redis.service';
import { ResponseInterceptor } from 'src/common/interceptors/response.interceptor';
import { HttpErrorFilter } from 'src/common/filters/http-exception.filter';
import { getStorageToken, ThrottlerStorage } from '@nestjs/throttler';
import { PrismaService } from 'src/prisma/prisma.service';
import {
  buildLoginPayload,
  clearThrottlerStorage,
  createActiveUser,
  createMfaMailMock,
  createRedisMock,
  expectCookieAttributes,
  expectErrorResponse,
  expectedCookieSameSite,
  extractCookieValue,
  getThrottlerStorageKeys,
  isRecord,
  parseJson,
  shouldRequireSecureCookies,
  type TestUser,
} from '../utils';

type SuccessResponse = {
  status: 'success';
  data: unknown;
};

const isSuccessResponse = (value: unknown): value is SuccessResponse => {
  if (!isRecord(value)) return false;
  if (value.status !== 'success') return false;
  return 'data' in value;
};

const expectSuccessResponse = (text: string): SuccessResponse => {
  const parsed = parseJson(text);
  expect(isSuccessResponse(parsed)).toBe(true);

  if (!isSuccessResponse(parsed)) {
    throw new Error('Expected success response');
  }

  return parsed;
};

describe('Auth Logout All Sessions (e2e)', () => {
  let app: NestFastifyApplication;
  let prismaService: PrismaService;
  let throttlerStorage: ThrottlerStorage;
  let testUser: TestUser;
  let otherUser: TestUser;
  const { mailServiceMock, getLastMfaCode, resetLastMfaCode } =
    createMfaMailMock();
  const { redisStore, redisServiceMock } = createRedisMock();

  const assertAuthCookies = (setCookie: string[] | string | undefined) => {
    expectCookieAttributes(setCookie, 'access_token', {
      httpOnly: true,
      sameSite: expectedCookieSameSite,
      path: '/',
      secure: shouldRequireSecureCookies,
    });
    expectCookieAttributes(setCookie, 'refresh_token', {
      httpOnly: true,
      sameSite: expectedCookieSameSite,
      path: '/',
      secure: shouldRequireSecureCookies,
    });
  };

  const loginAndVerifyMfa = async (user: TestUser) => {
    const agent = request.agent(app.getHttpServer());
    await agent.post('/auth/login').send(buildLoginPayload(user)).expect(201);

    await agent.post('/auth/mfa/challenge').expect(201);

    const code = getLastMfaCode();
    expect(code).not.toBeNull();

    const verifyResponse = await agent
      .post('/auth/mfa/verify')
      .send({ code: code ?? '' })
      .expect(201);

    assertAuthCookies(verifyResponse.headers['set-cookie']);

    const accessToken = extractCookieValue(
      verifyResponse.headers['set-cookie'],
      'access_token',
    );
    const refreshToken = extractCookieValue(
      verifyResponse.headers['set-cookie'],
      'refresh_token',
    );

    expect(accessToken).not.toBeNull();
    expect(refreshToken).not.toBeNull();

    return {
      agent,
      accessToken: accessToken ?? '',
      refreshToken: refreshToken ?? '',
    };
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(MailService)
      .useValue(mailServiceMock)
      .overrideProvider(RedisService)
      .useValue(redisServiceMock)
      .compile();

    app = moduleRef.createNestApplication<NestFastifyApplication>(
      new FastifyAdapter({
        bodyLimit: 50 * 1024 * 1024,
      }),
    );

    await app.register(cookie);
    await app.register(multipart);

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    app.useGlobalInterceptors(new ResponseInterceptor());
    app.useGlobalFilters(new HttpErrorFilter());

    await app.init();
    await app.getHttpAdapter().getInstance().ready();

    prismaService = moduleRef.get(PrismaService);
    throttlerStorage = moduleRef.get<ThrottlerStorage>(getStorageToken());
  });

  beforeEach(async () => {
    testUser = await createActiveUser(prismaService, {
      password: 'TestPass123!',
    });
    otherUser = await createActiveUser(prismaService, {
      password: 'OtherPass123!',
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
    redisStore.clear();
    resetLastMfaCode();
    clearThrottlerStorage(throttlerStorage);
  });

  afterAll(async () => {
    await app.close();
  });

  it('logs out all sessions and revokes them in DB', async () => {
    const { agent: agentOne } = await loginAndVerifyMfa(testUser);
    const { agent: agentTwo } = await loginAndVerifyMfa(testUser);

    const sessionsBefore = await prismaService.session.findMany({
      where: { userId: testUser.id },
    });
    expect(sessionsBefore.length).toBeGreaterThanOrEqual(2);

    const response = await agentOne.post('/auth/logout/all').expect(201);

    const sessionsAfter = await prismaService.session.findMany({
      where: { userId: testUser.id },
    });
    expect(sessionsAfter.length).toBeGreaterThanOrEqual(2);
    for (const session of sessionsAfter) {
      expect(session.revokedAt).not.toBeNull();
    }

    const setCookie = response.headers['set-cookie'];
    expect(extractCookieValue(setCookie, 'access_token')).toBeNull();
    expect(extractCookieValue(setCookie, 'refresh_token')).toBeNull();

    // Ensure both agents are blocked after logout-all.
    await agentOne.post('/auth/token/introspect').expect(401);
    await agentTwo.post('/auth/token/introspect').expect(401);
  });

  it('does not affect sessions of other users', async () => {
    const { agent: agentOne } = await loginAndVerifyMfa(testUser);
    const { agent: otherAgent } = await loginAndVerifyMfa(otherUser);

    await agentOne.post('/auth/logout/all').expect(201);

    const otherSessions = await prismaService.session.findMany({
      where: { userId: otherUser.id },
    });
    expect(otherSessions.length).toBeGreaterThan(0);
    for (const session of otherSessions) {
      expect(session.revokedAt).toBeNull();
    }

    const introspectResponse = await otherAgent
      .post('/auth/token/introspect')
      .expect(201);
    const introspectBody = expectSuccessResponse(introspectResponse.text);
    expect(introspectBody.status).toBe('success');
  });

  it('invalidates refresh tokens after logout-all', async () => {
    const { agent: agentOne } = await loginAndVerifyMfa(testUser);
    const { agent: agentTwo } = await loginAndVerifyMfa(testUser);

    await agentOne.post('/auth/logout/all').expect(201);

    await agentOne.post('/auth/refresh').expect(401);
    await agentTwo.post('/auth/refresh').expect(401);
  });

  it('rejects logout-all without authentication', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/logout/all')
      .expect(401);

    const errorBody = expectErrorResponse(response.text);
    expect(errorBody.statusCode).toBe(401);
  });

  it('rate limits excessive logout-all attempts', async () => {
    const { agent } = await loginAndVerifyMfa(testUser);

    const initialKeys = getThrottlerStorageKeys(throttlerStorage);
    await agent.post('/auth/logout/all').expect(201);
    const updatedKeys = getThrottlerStorageKeys(throttlerStorage);
    const newKeys = updatedKeys.filter((key) => !initialKeys.includes(key));
    const logoutKey = newKeys[0];

    expect(logoutKey).toBeDefined();
    if (!logoutKey) {
      throw new Error('Expected throttler key for logout-all endpoint');
    }

    const throttlerLimit = 5;
    const throttlerTtl = 60;
    for (let i = 0; i <= throttlerLimit; i += 1) {
      await throttlerStorage.increment(
        logoutKey,
        throttlerTtl,
        throttlerLimit,
        throttlerTtl,
        'default',
      );
    }

    const response = await agent.post('/auth/logout/all').expect(429);
    const errorBody = expectErrorResponse(response.text);
    expect(errorBody.statusCode).toBe(429);
  });
});
