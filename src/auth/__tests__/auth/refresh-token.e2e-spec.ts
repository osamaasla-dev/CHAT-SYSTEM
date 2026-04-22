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
import { SESSION_RATE_LIMITS } from 'src/auth/modules/session/constants/rate-limit.constants';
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

type RefreshSuccessResponse = {
  status: 'success';
  data: {
    access_token: string;
    refresh_token: string;
  };
};

const isSuccessResponse = (value: unknown): value is SuccessResponse => {
  if (!isRecord(value)) return false;
  if (value.status !== 'success') return false;
  return 'data' in value;
};

const isRefreshSuccessResponse = (
  value: unknown,
): value is RefreshSuccessResponse => {
  if (!isRecord(value)) return false;
  if (value.status !== 'success') return false;
  if (!isRecord(value.data)) return false;
  return (
    typeof value.data.access_token === 'string' &&
    typeof value.data.refresh_token === 'string'
  );
};

const expectSuccessResponse = (text: string): SuccessResponse => {
  const parsed = parseJson(text);
  expect(isSuccessResponse(parsed)).toBe(true);

  if (!isSuccessResponse(parsed)) {
    throw new Error('Expected success response');
  }

  return parsed;
};

const expectRefreshSuccessResponse = (text: string): RefreshSuccessResponse => {
  const parsed = parseJson(text);
  expect(isRefreshSuccessResponse(parsed)).toBe(true);

  if (!isRefreshSuccessResponse(parsed)) {
    throw new Error('Expected refresh success response');
  }

  return parsed;
};

describe('Auth Refresh Tokens (e2e)', () => {
  let app: NestFastifyApplication;
  let prismaService: PrismaService;
  let throttlerStorage: ThrottlerStorage;
  let testUser: TestUser;
  const { mailServiceMock, getLastMfaCode, resetLastMfaCode } =
    createMfaMailMock();
  const { redisStore, redisServiceMock } = createRedisMock();

  const loginAndVerifyMfa = async () => {
    const agent = request.agent(app.getHttpServer());
    await agent
      .post('/auth/login')
      .send(buildLoginPayload(testUser))
      .expect(201);

    await agent.post('/auth/mfa/challenge').expect(201);

    const code = getLastMfaCode();
    expect(code).not.toBeNull();

    const verifyResponse = await agent
      .post('/auth/mfa/verify')
      .send({ code: code ?? '' })
      .expect(201);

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

  it('refreshes tokens and validates new access token', async () => {
    const { agent, accessToken, refreshToken } = await loginAndVerifyMfa();

    const refreshResponse = await agent.post('/auth/refresh').expect(201);
    const refreshBody = expectRefreshSuccessResponse(refreshResponse.text);
    expect(typeof refreshBody.data.access_token).toBe('string');
    expect(typeof refreshBody.data.refresh_token).toBe('string');

    const newAccessToken = extractCookieValue(
      refreshResponse.headers['set-cookie'],
      'access_token',
    );
    const newRefreshToken = extractCookieValue(
      refreshResponse.headers['set-cookie'],
      'refresh_token',
    );

    expect(newAccessToken).not.toBeNull();
    expect(newAccessToken).not.toBe(accessToken);
    expect(newRefreshToken).not.toBeNull();
    if (newRefreshToken) {
      expect(newRefreshToken).not.toBe(refreshToken);
    }

    expectCookieAttributes(
      refreshResponse.headers['set-cookie'],
      'access_token',
      {
        httpOnly: true,
        sameSite: expectedCookieSameSite,
        path: '/',
        secure: shouldRequireSecureCookies,
      },
    );
    expectCookieAttributes(
      refreshResponse.headers['set-cookie'],
      'refresh_token',
      {
        httpOnly: true,
        sameSite: expectedCookieSameSite,
        path: '/',
        secure: shouldRequireSecureCookies,
      },
    );

    const introspectResponse = await agent
      .post('/auth/token/introspect')
      .expect(201);
    const introspectBody = expectSuccessResponse(introspectResponse.text);
    expect(introspectBody.status).toBe('success');
  });

  it('rejects refresh when token is missing or invalid', async () => {
    const missingResponse = await request(app.getHttpServer())
      .post('/auth/refresh')
      .expect(401);

    const missingError = expectErrorResponse(missingResponse.text);
    expect(missingError.statusCode).toBe(401);

    const invalidResponse = await request(app.getHttpServer())
      .post('/auth/refresh')
      .set('Cookie', 'refresh_token=invalid')
      .expect(401);

    const invalidError = expectErrorResponse(invalidResponse.text);
    expect(invalidError.statusCode).toBe(401);
  });

  it('rejects refresh token after logout', async () => {
    const { agent } = await loginAndVerifyMfa();

    await agent.post('/auth/logout').expect(201);

    const response = await agent.post('/auth/refresh').expect(401);
    const errorBody = expectErrorResponse(response.text);
    expect(errorBody.statusCode).toBe(401);
  });

  it('rejects refresh token after session expiry', async () => {
    const { agent } = await loginAndVerifyMfa();

    const session = await prismaService.session.findFirst({
      where: { userId: testUser.id },
    });
    expect(session).not.toBeNull();

    if (!session) {
      throw new Error('Expected session for refresh test');
    }

    await prismaService.session.update({
      where: { id: session.id },
      data: { expiresAt: new Date(Date.now() - 1000) },
    });

    const response = await agent.post('/auth/refresh').expect(401);
    const errorBody = expectErrorResponse(response.text);
    expect(errorBody.statusCode).toBe(401);
  });

  it('rate limits excessive refresh attempts', async () => {
    const { agent } = await loginAndVerifyMfa();

    const initialKeys = getThrottlerStorageKeys(throttlerStorage);
    await agent.post('/auth/refresh').expect(201);
    const updatedKeys = getThrottlerStorageKeys(throttlerStorage);
    const newKeys = updatedKeys.filter((key) => !initialKeys.includes(key));
    const refreshKey = newKeys[0];

    expect(refreshKey).toBeDefined();
    if (!refreshKey) {
      throw new Error('Expected throttler key for refresh token endpoint');
    }

    const { limit, windowSeconds } = SESSION_RATE_LIMITS.REFRESH;
    for (let i = 0; i <= limit; i += 1) {
      await throttlerStorage.increment(
        refreshKey,
        windowSeconds,
        limit,
        windowSeconds,
        'default',
      );
    }

    const response = await agent.post('/auth/refresh').expect(429);
    const errorBody = expectErrorResponse(response.text);
    expect(errorBody.statusCode).toBe(429);
  });
});
