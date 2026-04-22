import './test-env';
import {
  disconnectTestDatabase,
  resetTestDatabase,
  seedTestDatabase,
} from './utils/test-db';

beforeEach(async () => {
  await resetTestDatabase();
  await seedTestDatabase();
});

afterAll(async () => {
  await disconnectTestDatabase();
});
