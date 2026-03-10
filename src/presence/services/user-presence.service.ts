import { Injectable } from '@nestjs/common';
import { RedisService } from 'src/redis/redis.service';
import { PRESENCE_KEYS } from '../constants/presence-keys.constants';

@Injectable()
export class UserPresenceService {
  constructor(private readonly redisService: RedisService) {}

  async addSessionToUser(userId: string, sessionId: string): Promise<void> {
    const normalizedUserId = userId.trim();
    const normalizedSessionId = sessionId.trim();
    if (!normalizedUserId || !normalizedSessionId) {
      return;
    }

    const key = PRESENCE_KEYS.userSessions(normalizedUserId);
    await this.redisService.sAdd(key, normalizedSessionId);
  }

  async removeSessionFromUser(
    userId: string,
    sessionId: string,
  ): Promise<void> {
    const normalizedUserId = userId.trim();
    const normalizedSessionId = sessionId.trim();
    if (!normalizedUserId || !normalizedSessionId) {
      return;
    }

    const key = PRESENCE_KEYS.userSessions(normalizedUserId);
    await this.redisService.sRem(key, normalizedSessionId);
  }

  async getUserSessions(userId: string): Promise<string[]> {
    const normalizedUserId = userId.trim();
    if (!normalizedUserId) {
      return [];
    }

    const key = PRESENCE_KEYS.userSessions(normalizedUserId);
    return this.redisService.sMembers(key);
  }

  async isUserOnline(userId: string): Promise<boolean> {
    const normalizedUserId = userId.trim();
    if (!normalizedUserId) {
      return false;
    }

    const key = PRESENCE_KEYS.userSessions(normalizedUserId);
    const count = await this.redisService.sCard(key);
    return count > 0;
  }
}
