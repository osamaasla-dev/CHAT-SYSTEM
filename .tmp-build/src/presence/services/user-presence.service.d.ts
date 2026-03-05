import { RedisService } from 'src/redis/redis.service';
export declare class UserPresenceService {
    private readonly redisService;
    constructor(redisService: RedisService);
    addSessionToUser(userId: string, sessionId: string): Promise<void>;
    removeSessionFromUser(userId: string, sessionId: string): Promise<void>;
    getUserSessions(userId: string): Promise<string[]>;
    isUserOnline(userId: string): Promise<boolean>;
}
