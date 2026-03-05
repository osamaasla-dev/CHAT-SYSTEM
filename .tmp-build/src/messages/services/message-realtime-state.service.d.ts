import { RedisService } from 'src/redis/redis.service';
export declare class MessageRealtimeStateService {
    private readonly redisService;
    constructor(redisService: RedisService);
    openChatView(userId: string, chatId: string, socketId: string): Promise<void>;
    closeChatView(userId: string, chatId: string, socketId: string): Promise<void>;
    clearSocketViews(userId: string, socketId: string): Promise<void>;
    isUserViewingChat(userId: string, chatId: string): Promise<boolean>;
}
