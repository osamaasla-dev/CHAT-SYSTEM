import { Test } from '@nestjs/testing';
import { ValidationPipe } from '@nestjs/common';
import { FastifyAdapter } from '@nestjs/platform-fastify';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import cookie from '@fastify/cookie';
import multipart from '@fastify/multipart';
import { getStorageToken, ThrottlerStorage } from '@nestjs/throttler';
import { AppModule } from 'src/app.module';
import { MailService } from 'src/mail/mail.service';
import { RedisService } from 'src/redis/redis.service';
import { ResponseInterceptor } from 'src/common/interceptors/response.interceptor';
import { HttpErrorFilter } from 'src/common/filters/http-exception.filter';
import { PrismaService } from 'src/prisma/prisma.service';
import {
  clearThrottlerStorage,
  createMfaMailMock,
  createRedisMock,
} from 'src/auth/__tests__/utils';

type RedisMock = ReturnType<typeof createRedisMock>;

export type MessagesTestContext = {
  app: NestFastifyApplication;
  prismaService: PrismaService;
  throttlerStorage: ThrottlerStorage;
  redisStore: RedisMock['redisStore'];
  redisServiceMock: RedisMock['redisServiceMock'];
  getLastMfaCode: () => string | null;
  resetLastMfaCode: () => void;
  cleanup: () => void;
  close: () => Promise<void>;
};

export const createMessagesTestContext =
  async (): Promise<MessagesTestContext> => {
    const { mailServiceMock, getLastMfaCode, resetLastMfaCode } =
      createMfaMailMock();
    const { redisStore, redisServiceMock } = createRedisMock();

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(MailService)
      .useValue(mailServiceMock)
      .overrideProvider(RedisService)
      .useValue(redisServiceMock)
      .compile();

    const app = moduleRef.createNestApplication<NestFastifyApplication>(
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

    const prismaService = moduleRef.get(PrismaService);
    const throttlerStorage = moduleRef.get<ThrottlerStorage>(getStorageToken());

    const cleanup = () => {
      jest.clearAllMocks();
      redisStore.clear();
      resetLastMfaCode();
      clearThrottlerStorage(throttlerStorage);
    };

    const close = () => app.close();

    return {
      app,
      prismaService,
      throttlerStorage,
      redisStore,
      redisServiceMock,
      getLastMfaCode,
      resetLastMfaCode,
      cleanup,
      close,
    };
  };
