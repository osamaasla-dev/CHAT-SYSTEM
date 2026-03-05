import { Injectable } from '@nestjs/common';
import { RedisService } from 'src/redis/redis.service';

const chatViewKey = (userId: string, chatId: string) =>
  `messages:active-chat:user:${userId}:chat:${chatId}`;
const socketChatIndexKey = (socketId: string) =>
  `messages:active-chat:socket:${socketId}`;

@Injectable()
export class MessageRealtimeStateService {
  constructor(private readonly redisService: RedisService) {}

  async openChatView(
    userId: string,
    chatId: string,
    socketId: string,
  ): Promise<void> {
    await Promise.all([
      this.redisService.sAdd(chatViewKey(userId, chatId), socketId),
      this.redisService.sAdd(socketChatIndexKey(socketId), chatId),
    ]);
  }

  async closeChatView(
    userId: string,
    chatId: string,
    socketId: string,
  ): Promise<void> {
    await Promise.all([
      this.redisService.sRem(chatViewKey(userId, chatId), socketId),
      this.redisService.sRem(socketChatIndexKey(socketId), chatId),
    ]);
  }

  async clearSocketViews(userId: string, socketId: string): Promise<void> {
    const chatIds = await this.redisService.sMembers(
      socketChatIndexKey(socketId),
    );

    await Promise.all(
      chatIds.map((chatId) =>
        this.redisService.sRem(chatViewKey(userId, chatId), socketId),
      ),
    );

    await this.redisService.delete(socketChatIndexKey(socketId));
  }

  async isUserViewingChat(userId: string, chatId: string): Promise<boolean> {
    const count = await this.redisService.sCard(chatViewKey(userId, chatId));
    return count > 0;
  }
}
