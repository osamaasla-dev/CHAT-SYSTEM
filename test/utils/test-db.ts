import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import { PrismaClient, UserStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const databaseUrl = process.env.DATABASE_URL?.trim();

if (!databaseUrl) {
  throw new Error('DATABASE_URL is not set for tests');
}

const adapter = new PrismaBetterSqlite3({ url: databaseUrl });
const prisma = new PrismaClient({ adapter });

export async function resetTestDatabase() {
  await prisma.$executeRawUnsafe('PRAGMA foreign_keys=OFF;');
  const tables = await prisma.$queryRawUnsafe<{ name: string }[]>(
    "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name != '_prisma_migrations';",
  );
  for (const table of tables) {
    await prisma.$executeRawUnsafe(`DELETE FROM "${table.name}";`);
  }
  await prisma.$executeRawUnsafe('PRAGMA foreign_keys=ON;');
}

export async function seedTestDatabase() {
  const passwordHash = await bcrypt.hash('TestPass123!', 10);
  const now = new Date();

  await prisma.user.createMany({
    data: [
      {
        name: 'Test User One',
        username: 'testuser1',
        email: 'testuser1@example.com',
        password: passwordHash,
        status: UserStatus.ACTIVE,
        emailVerifiedAt: now,
      },
      {
        name: 'Test User Two',
        username: 'testuser2',
        email: 'testuser2@example.com',
        password: passwordHash,
        status: UserStatus.ACTIVE,
        emailVerifiedAt: now,
      },
    ],
  });
}

export async function disconnectTestDatabase() {
  await prisma.$disconnect();
}
