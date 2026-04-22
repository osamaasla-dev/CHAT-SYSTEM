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
import { MFA_CHALLENGE_TTL_SECONDS } from 'src/auth/modules/mfa/constants/mfa.constants';
import {
  buildChallengeKey,
  MFA_TEMP_SESSION_COOKIE,
  MFA_TOKEN_COOKIE,
} from 'src/auth/modules/mfa/utils/mfa-utils';
import { cryptoHash } from 'src/common/utils/crypto-hash';
import { PrismaService } from 'src/prisma/prisma.service';
import {
  buildLoginPayload,
  buildUniqueSuffix,
  clearThrottlerStorage,
  createActiveUser,
  createMfaMailMock,
  createRedisMock,
  expectCookieAttributes,
  expectErrorResponse,
  expectedCookieSameSite,
  expectStatusIn,
  extractCookieValue,
  isRecord,
  parseJson,
  shouldRequireSecureCookies,
  type TestUser,
} from '../utils';

type SuccessResponse = {
  status: 'success';
  data: unknown;
};

type LoginSuccessResponse = {
  status: 'success';
  data: { mfa_required: boolean };
};

type MfaChallengeResponse = {
  status: 'success';
  data: { expiresIn: number };
};

type MfaVerifyResponse = {
  status: 'success';
  data: { verified: boolean };
};

const isSuccessResponse = (value: unknown): value is SuccessResponse => {
  if (!isRecord(value)) return false;
  if (value.status !== 'success') return false;
  return 'data' in value;
};

const isLoginSuccessResponse = (
  value: unknown,
): value is LoginSuccessResponse => {
  if (!isRecord(value)) return false;
  if (value.status !== 'success') return false;
  if (!isRecord(value.data)) return false;
  return typeof value.data.mfa_required === 'boolean';
};

const isMfaChallengeResponse = (
  value: unknown,
): value is MfaChallengeResponse => {
  if (!isRecord(value)) return false;
  if (value.status !== 'success') return false;
  if (!isRecord(value.data)) return false;
  return typeof value.data.expiresIn === 'number';
};

const isMfaVerifyResponse = (value: unknown): value is MfaVerifyResponse => {
  if (!isRecord(value)) return false;
  if (value.status !== 'success') return false;
  if (!isRecord(value.data)) return false;
  return value.data.verified === true;
};

const expectSuccessResponse = (text: string): SuccessResponse => {
  const parsed = parseJson(text);
  expect(isSuccessResponse(parsed)).toBe(true);

  if (!isSuccessResponse(parsed)) {
    throw new Error('Expected success response');
  }

  return parsed;
};

const expectLoginSuccessResponse = (text: string): LoginSuccessResponse => {
  const parsed = parseJson(text);
  expect(isLoginSuccessResponse(parsed)).toBe(true);

  if (!isLoginSuccessResponse(parsed)) {
    throw new Error('Expected login success response');
  }

  return parsed;
};

const expectMfaChallengeResponse = (text: string): MfaChallengeResponse => {
  const parsed = parseJson(text);
  expect(isMfaChallengeResponse(parsed)).toBe(true);

  if (!isMfaChallengeResponse(parsed)) {
    throw new Error('Expected MFA challenge response');
  }

  return parsed;
};

const expectMfaVerifyResponse = (text: string): MfaVerifyResponse => {
  const parsed = parseJson(text);
  expect(isMfaVerifyResponse(parsed)).toBe(true);

  if (!isMfaVerifyResponse(parsed)) {
    throw new Error('Expected MFA verify response');
  }

  return parsed;
};

describe('Auth Login (e2e)', () => {
  let app: NestFastifyApplication;
  let prismaService: PrismaService;
  let throttlerStorage: ThrottlerStorage;
  let testUser: TestUser;
  const { mailServiceMock, getLastMfaCode, resetLastMfaCode } =
    createMfaMailMock();
  const { redisStore, redisServiceMock, expireRedisKey } = createRedisMock();

  const loginAndChallenge = async (credentials: {
    email: string;
    password: string;
  }) => {
    const agent = request.agent(app.getHttpServer());
    const loginResponse = await agent
      .post('/auth/login')
      .send(credentials)
      .expect(201);

    expectLoginSuccessResponse(loginResponse.text);

    const challengeResponse = await agent
      .post('/auth/mfa/challenge')
      .expect(201);

    const challengeBody = expectMfaChallengeResponse(challengeResponse.text);
    expect(challengeBody.data.expiresIn).toBe(MFA_CHALLENGE_TTL_SECONDS);
    expectCookieAttributes(
      challengeResponse.headers['set-cookie'],
      MFA_TOKEN_COOKIE,
      {
        httpOnly: true,
        sameSite: expectedCookieSameSite,
        path: '/',
        secure: shouldRequireSecureCookies,
      },
    );

    const mfaCode = getLastMfaCode();
    expect(mfaCode).not.toBeNull();

    return { agent, challengeResponse, mfaCode: mfaCode ?? '' };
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

  it('triggers MFA on login', async () => {
    const agent = request.agent(app.getHttpServer());
    const response = await agent
      .post('/auth/login')
      .send(buildLoginPayload(testUser))
      .expect(201);

    const responseBody = expectLoginSuccessResponse(response.text);
    expect(responseBody.data.mfa_required).toBe(true);

    const tempSessionCookie = extractCookieValue(
      response.headers['set-cookie'],
      MFA_TEMP_SESSION_COOKIE,
    );
    expect(tempSessionCookie).not.toBeNull();
    expectCookieAttributes(
      response.headers['set-cookie'],
      MFA_TEMP_SESSION_COOKIE,
      {
        httpOnly: true,
        sameSite: expectedCookieSameSite,
        path: '/',
        secure: shouldRequireSecureCookies,
      },
    );
  });

  it('rejects login for unknown user', async () => {
    const missingEmail = `missing.${buildUniqueSuffix()}@example.com`;
    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: missingEmail, password: testUser.password })
      .expect((res) => {
        expectStatusIn(res.status, [401, 404]);
      });

    const errorBody = expectErrorResponse(response.text);
    expectStatusIn(errorBody.statusCode, [401, 404]);
    if (errorBody.statusCode === 401) {
      expect(errorBody.message).toBe('INVALID_CREDIENTIALS');
    }
  });

  it('rejects login with invalid password', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: testUser.email, password: 'WrongPass123!' })
      .expect((res) => {
        expectStatusIn(res.status, [400, 401]);
      });

    const errorBody = expectErrorResponse(response.text);
    expectStatusIn(errorBody.statusCode, [400, 401]);
    if (errorBody.statusCode === 400 || errorBody.statusCode === 401) {
      expect(errorBody.message).toBe('INVALID_CREDIENTIALS');
    }
  });

  it('blocks login when rate limit exceeded', async () => {
    redisServiceMock.applyRateLimit.mockResolvedValueOnce({
      attempts: 10,
      limit: 5,
    });

    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .send(buildLoginPayload(testUser))
      .expect(429);

    const errorBody = expectErrorResponse(response.text);
    expect(errorBody.statusCode).toBe(429);
  });

  it('verifies MFA code successfully and invalidates tokens after logout', async () => {
    const { agent, mfaCode } = await loginAndChallenge(
      buildLoginPayload(testUser),
    );

    const verifyResponse = await agent
      .post('/auth/mfa/verify')
      .send({ code: mfaCode })
      .expect(201);

    const verifyBody = expectMfaVerifyResponse(verifyResponse.text);
    expect(verifyBody.data.verified).toBe(true);

    const introspectResponse = await agent
      .post('/auth/token/introspect')
      .expect(201);
    const introspectBody = expectSuccessResponse(introspectResponse.text);
    expect(introspectBody.status).toBe('success');

    await agent.post('/auth/logout').expect(201);

    await agent.post('/auth/token/introspect').expect(401);
  });

  it('rejects MFA verify without login', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/mfa/verify')
      .send({ code: '123456' })
      .expect((res) => {
        expectStatusIn(res.status, [400, 403]);
      });

    const errorBody = expectErrorResponse(response.text);
    expectStatusIn(errorBody.statusCode, [400, 403]);
    if (errorBody.statusCode === 400) {
      expect(errorBody.message).toBe('INVALID_MFA_TOKEN');
    }
  });

  it('rejects MFA verify with invalid code', async () => {
    const { agent } = await loginAndChallenge(buildLoginPayload(testUser));

    const response = await agent
      .post('/auth/mfa/verify')
      .send({ code: '000000' })
      .expect(400);

    const errorBody = expectErrorResponse(response.text);
    expect(errorBody.statusCode).toBe(400);
    expect(errorBody.message).toBe('INVALID_MFA_CODE');
  });

  it('rejects MFA verify when challenge expired', async () => {
    const { agent, challengeResponse } = await loginAndChallenge(
      buildLoginPayload(testUser),
    );

    const mfaToken = extractCookieValue(
      challengeResponse.headers['set-cookie'],
      MFA_TOKEN_COOKIE,
    );
    expect(mfaToken).not.toBeNull();

    const challengeKey = buildChallengeKey(cryptoHash(mfaToken ?? ''));
    expireRedisKey(challengeKey);

    const response = await agent
      .post('/auth/mfa/verify')
      .send({ code: getLastMfaCode() ?? '123456' })
      .expect(400);

    const errorBody = expectErrorResponse(response.text);
    expect(errorBody.statusCode).toBe(400);
    expect(errorBody.message).toBe('INVALID_MFA_TOKEN');
  });

  it('blocks MFA verify when rate limit exceeded', async () => {
    const { agent, mfaCode } = await loginAndChallenge(
      buildLoginPayload(testUser),
    );

    redisServiceMock.applyRateLimit.mockResolvedValueOnce({
      attempts: 10,
      limit: 5,
    });

    const response = await agent
      .post('/auth/mfa/verify')
      .send({ code: mfaCode })
      .expect(429);

    const errorBody = expectErrorResponse(response.text);
    expect(errorBody.statusCode).toBe(429);
  });
});
