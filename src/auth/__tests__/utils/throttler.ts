import type { ThrottlerStorage } from '@nestjs/throttler';

type ThrottlerStorageWithMap = ThrottlerStorage & {
  storage: Map<string, unknown>;
  timeoutIds?: Map<string, NodeJS.Timeout[]>;
};

const hasStorageMap = (
  value: ThrottlerStorage,
): value is ThrottlerStorageWithMap =>
  'storage' in value &&
  (value as ThrottlerStorageWithMap).storage instanceof Map;

export const clearThrottlerStorage = (
  storage: ThrottlerStorage | null | undefined,
) => {
  if (!storage) return;
  if (!hasStorageMap(storage)) return;

  const timeoutIds = storage.timeoutIds;
  if (timeoutIds instanceof Map) {
    for (const timeouts of timeoutIds.values()) {
      timeouts.forEach((timeout) => clearTimeout(timeout));
    }
    timeoutIds.clear();
  }

  storage.storage.clear();
};

export const getThrottlerStorageKeys = (
  storage: ThrottlerStorage | null | undefined,
): string[] => {
  if (!storage) return [];
  if (!hasStorageMap(storage)) return [];
  return Array.from(storage.storage.keys());
};
