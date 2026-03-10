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
    const normalizedUserId = state.userId.trim();
    if (!normalizedUserId) {
      return;
    }

    const key = PRESENCE_KEYS.userState(normalizedUserId);
    await this.redisService.set<UserState>(key, {
      ...state,
      userId: normalizedUserId,
    });
  }

  async getUserState(
    currentUserId: string,
    targetUserId: string,
  ): Promise<UserState | null> {
    const normalizedCurrentUserId = currentUserId.trim();
    const normalizedTargetUserId = targetUserId.trim();

    if (!normalizedCurrentUserId || !normalizedTargetUserId) {
      return null;
    }

    const hasBlock = await this.blocksService.hasBlockBetweenUsers(
      normalizedCurrentUserId,
      normalizedTargetUserId,
    );

    if (hasBlock) {
      return null;
    }

    const [targetPresenceHidden, currentPresenceHidden] = await Promise.all([
      this.privacyService.isPresenceHidden(normalizedTargetUserId),
      this.privacyService.isPresenceHidden(normalizedCurrentUserId),
    ]);

    if (targetPresenceHidden || currentPresenceHidden) {
      return null;
    }

    const key = PRESENCE_KEYS.userState(normalizedTargetUserId);
    return this.redisService.get<UserState>(key);
  }
}
