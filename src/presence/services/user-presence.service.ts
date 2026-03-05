import { Injectable } from '@nestjs/common';
import { RedisService } from 'src/redis/redis.service';
import { PRESENCE_KEYS } from '../constants/presence-keys.constants';

@Injectable()
export class UserPresenceService {
  constructor(private readonly redisService: RedisService) {}

  async addSessionToUser(userId: string, sessionId: string): Promise<void> {
    const key = PRESENCE_KEYS.userSessions(userId);
    await this.redisService.sAdd(key, sessionId);
  }

  async removeSessionFromUser(
    userId: string,
    sessionId: string,
  ): Promise<void> {
    const key = PRESENCE_KEYS.userSessions(userId);
    await this.redisService.sRem(key, sessionId);
  }

  async getUserSessions(userId: string): Promise<string[]> {
    const key = PRESENCE_KEYS.userSessions(userId);
    return this.redisService.sMembers(key);
  }

  async isUserOnline(userId: string): Promise<boolean> {
    const key = PRESENCE_KEYS.userSessions(userId);
    const count = await this.redisService.sCard(key);
    return count > 0;
  }
}
