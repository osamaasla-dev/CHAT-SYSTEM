import { RedisService } from 'src/redis/redis.service';
import { BlocksService } from 'src/blocks/blocks.service';
import { PrivacyService } from 'src/settings/features/privacy/privacy.service';
export type UserPresenceStatus = 'online' | 'offline';
export interface UserState {
    userId: string;
    status: UserPresenceStatus;
    lastSeen?: string;
}
export declare class UserStateService {
    private readonly redisService;
    private readonly blocksService;
    private readonly privacyService;
    constructor(redisService: RedisService, blocksService: BlocksService, privacyService: PrivacyService);
    setUserState(state: UserState): Promise<void>;
    getUserState(currentUserId: string, targetUserId: string): Promise<UserState | null>;
}
