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
import { UserAuthEmailService } from 'src/users/features/credentials/user-auth-email.service';
import { UserRole, UserStatus } from '@prisma/client';
import { getStorageToken, ThrottlerStorage } from '@nestjs/throttler';
import { PrismaService } from 'src/prisma/prisma.service';
import {
  buildTestUserInput,
  clearThrottlerStorage,
  createActiveUser,
  expectErrorResponse,
  isRecord,
  normalizeEmail,
  parseJson,
} from '../utils';

type SignupSuccessResponse = {
  status: 'success';
  data: {
    id: string;
    email: string;
    name: string;
    role: UserRole;
  };
};

const userRoleValues: string[] = Object.values(UserRole);

const isSignupSuccessResponse = (
  value: unknown,
): value is SignupSuccessResponse => {
  if (!isRecord(value)) return false;
  if (value.status !== 'success') return false;

  const data = value.data;
  if (!isRecord(data)) return false;

  const { id, email, name, role } = data;
  if (typeof id !== 'string') return false;
  if (typeof email !== 'string') return false;
  if (typeof name !== 'string') return false;
  if (typeof role !== 'string') return false;

  return userRoleValues.includes(role);
};

const expectSignupSuccessResponse = (text: string): SignupSuccessResponse => {
  const parsed = parseJson(text);
  expect(isSignupSuccessResponse(parsed)).toBe(true);

  if (!isSignupSuccessResponse(parsed)) {
    throw new Error('Expected signup success response');
  }

  return parsed;
};

describe('Auth Signup (e2e)', () => {
  let app: NestFastifyApplication;
  let prismaService: PrismaService;
  let userAuthEmailService: UserAuthEmailService;
  let throttlerStorage: ThrottlerStorage;

  const verificationExpiresAt = new Date('2030-01-01T00:00:00.000Z');
  const mailServiceMock = {
    sendVerificationEmail: jest.fn().mockResolvedValue({
      rawToken: 'test-email-raw',
      digest: 'test-email-digest',
      expiresAt: verificationExpiresAt,
    }),
  };

  const redisServiceMock = {
    applyRateLimit: jest.fn().mockResolvedValue({ attempts: 1, limit: 5 }),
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
    userAuthEmailService = moduleRef.get(UserAuthEmailService);
    throttlerStorage = moduleRef.get<ThrottlerStorage>(getStorageToken());
  });

  afterEach(() => {
    jest.clearAllMocks();
    clearThrottlerStorage(throttlerStorage);
  });

  afterAll(async () => {
    await app.close();
  });

  it('signs up a new user and returns normalized payload', async () => {
    const seedUser = buildTestUserInput();
    const rawEmail = seedUser.email.toUpperCase();
    const normalizedEmail = normalizeEmail(rawEmail);
    const rawName = `  ${seedUser.name}  `;

    const payload = {
      name: rawName,
      email: rawEmail,
      password: seedUser.password,
    };

    const response = await request(app.getHttpServer())
      .post('/auth/signup')
      .send(payload)
      .expect(201);

    const responseBody = expectSignupSuccessResponse(response.text);
    expect(typeof responseBody.data.id).toBe('string');
    expect(responseBody.data).toEqual({
      id: responseBody.data.id,
      email: normalizedEmail,
      name: seedUser.name,
      role: UserRole.USER,
    });

    expect(mailServiceMock.sendVerificationEmail).toHaveBeenCalledWith({
      to: normalizedEmail,
      userName: seedUser.name,
    });
    expect(redisServiceMock.applyRateLimit).toHaveBeenCalled();

    const createdUser = await userAuthEmailService.findByEmail(normalizedEmail);

    expect(createdUser).not.toBeNull();
    expect(createdUser?.status).toBe(UserStatus.PENDING);
    expect(createdUser?.emailVerifiedAt).toBeNull();
    expect(createdUser?.emailVerificationToken).toBe('test-email-digest');
    expect(createdUser?.emailVerificationExpiresAt?.toISOString()).toBe(
      verificationExpiresAt.toISOString(),
    );
    expect(createdUser?.password).not.toBe(payload.password);
  });

  it('rejects signup if email already exists', async () => {
    const existingUser = await createActiveUser(prismaService);
    const payload = {
      name: 'Test User',
      email: existingUser.email.toUpperCase(),
      password: 'StrongPass123!',
    };

    const response = await request(app.getHttpServer())
      .post('/auth/signup')
      .send(payload)
      .expect(400);

    const errorBody = expectErrorResponse(response.text);
    expect(errorBody).toEqual({
      status: 'error',
      statusCode: 400,
      message: 'EMAIL_EXISTS',
    });
  });

  it('rejects invalid input', async () => {
    const invalidPayloads = [
      {
        name: 'Test User',
        email: 'not-an-email',
        password: 'StrongPass123!',
      },
      {
        name: '',
        email: 'valid@example.com',
        password: 'StrongPass123!',
      },
      {
        name: 'Test User',
        email: 'valid@example.com',
        password: 'weak',
      },
    ];

    for (const payload of invalidPayloads) {
      const response = await request(app.getHttpServer())
        .post('/auth/signup')
        .send(payload)
        .expect(400);

      const errorBody = expectErrorResponse(response.text);
      expect(errorBody.statusCode).toBe(400);
    }
  });

  it('blocks signup when rate limit exceeded', async () => {
    redisServiceMock.applyRateLimit.mockResolvedValueOnce({
      attempts: 6,
      limit: 5,
    });

    const limitedUser = buildTestUserInput();
    const payload = {
      name: 'Test User',
      email: limitedUser.email,
      password: limitedUser.password,
    };

    const response = await request(app.getHttpServer())
      .post('/auth/signup')
      .send(payload)
      .expect(429);

    const errorBody = expectErrorResponse(response.text);
    expect(errorBody.statusCode).toBe(429);
  });
});
