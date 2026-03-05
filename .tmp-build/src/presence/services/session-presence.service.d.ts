import type { Socket, Server } from 'socket.io';
import { RedisService } from 'src/redis/redis.service';
export declare class SessionPresenceService {
    private readonly redisService;
    constructor(redisService: RedisService);
    handleNewSocket(sessionId: string, socket: Socket, server: Server): Promise<void>;
    clearSessionPresence(sessionId: string): Promise<void>;
    getSocketIdForSession(sessionId: string): Promise<string | null>;
}
