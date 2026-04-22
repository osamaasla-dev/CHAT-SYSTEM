import { UserStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import type { PrismaService } from 'src/prisma/prisma.service';
import type { TestUser, TestUserInput } from './types';

export const buildUniqueSuffix = () =>
  `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

export const normalizeEmail = (email: string) => email.trim().toLowerCase();

export const buildTestUserInput = (
  overrides: Partial<TestUserInput> = {},
): TestUserInput => {
  const suffix = buildUniqueSuffix();
  const base: TestUserInput = {
    name: `Test User ${suffix}`,
    username: `testuser_${suffix}`,
    email: `user.${suffix}@example.com`,
    password: 'StrongPass123!',
  };
  return { ...base, ...overrides };
};

export const buildLoginPayload = (
  user: Pick<TestUser, 'email' | 'password'>,
) => ({
  email: user.email,
  password: user.password,
});

export const createActiveUser = async (
  prismaService: PrismaService,
  overrides: Partial<TestUserInput> = {},
): Promise<TestUser> => {
  const payload = buildTestUserInput(overrides);
  const normalizedEmail = normalizeEmail(payload.email);
  const passwordHash = await bcrypt.hash(payload.password, 10);

  const created = await prismaService.user.create({
    data: {
      name: payload.name,
      username: payload.username,
      email: normalizedEmail,
      password: passwordHash,
      status: UserStatus.ACTIVE,
      emailVerifiedAt: new Date(),
    },
  });

  return {
    id: created.id,
    name: payload.name,
    username: payload.username,
    email: normalizedEmail,
    password: payload.password,
  };
};
