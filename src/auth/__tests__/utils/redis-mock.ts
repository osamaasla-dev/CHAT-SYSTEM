import type { RedisEntry } from './types';

export const createRedisMock = () => {
  const redisStore = new Map<string, RedisEntry>();

  const getEntry = (key: string): RedisEntry | null => {
    const entry = redisStore.get(key);
    if (!entry) return null;
    if (entry.expiresAt && entry.expiresAt <= Date.now()) {
      redisStore.delete(key);
      return null;
    }
    return entry;
  };

  const redisSet = (key: string, value: unknown, ttlSeconds?: number): void => {
    const expiresAt =
      ttlSeconds && ttlSeconds > 0 ? Date.now() + ttlSeconds * 1000 : undefined;
    redisStore.set(key, { value, expiresAt });
  };

  const redisGet = <T>(key: string): T | null => {
    const entry = getEntry(key);
    if (!entry) return null;
    return entry.value as T;
  };

  const redisDelete = (key: string): number => {
    return redisStore.delete(key) ? 1 : 0;
  };

  const normalizeMembers = (members: string[]) =>
    members.map((member) => member.trim()).filter(Boolean);

  const isStringSet = (value: unknown): value is Set<string> =>
    value instanceof Set &&
    Array.from(value.values()).every((entry) => typeof entry === 'string');

  const ensureSet = (key: string): Set<string> => {
    const entry = getEntry(key);
    if (entry && isStringSet(entry.value)) {
      return entry.value;
    }

    const nextSet = new Set<string>();
    redisStore.set(key, { value: nextSet, expiresAt: entry?.expiresAt });
    return nextSet;
  };

  const redisSAdd = (key: string, ...members: string[]): number => {
    const normalized = normalizeMembers(members);
    if (normalized.length === 0) return 0;
    const set = ensureSet(key);
    let added = 0;
    for (const member of normalized) {
      if (!set.has(member)) {
        set.add(member);
        added += 1;
      }
    }
    return added;
  };

  const redisSRem = (key: string, ...members: string[]): number => {
    const entry = getEntry(key);
    if (!entry || !isStringSet(entry.value)) return 0;
    const normalized = normalizeMembers(members);
    let removed = 0;
    for (const member of normalized) {
      if (entry.value.delete(member)) {
        removed += 1;
      }
    }
    return removed;
  };

  const redisSMembers = (key: string): string[] => {
    const entry = getEntry(key);
    if (!entry || !isStringSet(entry.value)) return [];
    return Array.from(entry.value.values());
  };

  const redisSCard = (key: string): number => {
    const entry = getEntry(key);
    if (!entry || !isStringSet(entry.value)) return 0;
    return entry.value.size;
  };

  const redisIncrement = (key: string, amount = 1): number => {
    const entry = getEntry(key);
    const current = entry && typeof entry.value === 'number' ? entry.value : 0;
    const next = current + amount;
    redisStore.set(key, { value: next, expiresAt: entry?.expiresAt });
    return next;
  };

  const redisExpire = (key: string, ttlSeconds: number): number => {
    const entry = getEntry(key);
    if (!entry) return 0;
    entry.expiresAt = Date.now() + ttlSeconds * 1000;
    return 1;
  };

  const expireRedisKey = (key: string) => {
    const entry = redisStore.get(key);
    if (entry) {
      entry.expiresAt = Date.now() - 1000;
    }
  };

  const redisServiceMock = {
    set: jest.fn(redisSet),
    get: jest.fn(redisGet),
    delete: jest.fn(redisDelete),
    sAdd: jest.fn(redisSAdd),
    sRem: jest.fn(redisSRem),
    sMembers: jest.fn(redisSMembers),
    sCard: jest.fn(redisSCard),
    increment: jest.fn(redisIncrement),
    expire: jest.fn(redisExpire),
    applyRateLimit: jest.fn((key: string, limit: number, ttl: number) => {
      const attempts = redisIncrement(key);
      if (attempts === 1) {
        redisExpire(key, ttl);
      }
      return Promise.resolve({ attempts, limit });
    }),
  };

  return { redisStore, redisServiceMock, expireRedisKey };
};
