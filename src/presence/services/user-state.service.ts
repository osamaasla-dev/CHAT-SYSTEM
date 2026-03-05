import { Injectable } from '@nestjs/common';
import { RedisService } from 'src/redis/redis.service';
import { PRESENCE_KEYS } from '../constants/presence-keys.constants';
import { BlocksService } from 'src/blocks/blocks.service';
import { PrivacyService } from 'src/settings/features/privacy/privacy.service';

export type UserPresenceStatus = 'online' | 'offline';

export interface UserState {
  userId: string;
  status: UserPresenceStatus;
  lastSeen?: string; // ISO string
}

@Injectable()
export class UserStateService {
  constructor(
    private readonly redisService: RedisService,
    private readonly blocksService: BlocksService,
    private readonly privacyService: PrivacyService,
  ) {}

  async setUserState(state: UserState): Promise<void> {
    const key = PRESENCE_KEYS.userState(state.userId);
    await this.redisService.set<UserState>(key, state);
  }

  async getUserState(
    currentUserId: string,
    targetUserId: string,
  ): Promise<UserState | null> {
    const hasBlock = await this.blocksService.hasBlockBetweenUsers(
      currentUserId,
      targetUserId,
    );

    if (hasBlock) {
      return null;
    }

    const [targetPresenceHidden, currentPresenceHidden] = await Promise.all([
      this.privacyService.isPresenceHidden(targetUserId),
      this.privacyService.isPresenceHidden(currentUserId),
    ]);

    if (targetPresenceHidden || currentPresenceHidden) {
      return null;
    }

    const key = PRESENCE_KEYS.userState(targetUserId);
    return this.redisService.get<UserState>(key);
  }
}
