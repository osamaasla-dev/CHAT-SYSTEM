import { Injectable } from '@nestjs/common';
import type { Socket, Server } from 'socket.io';
import { RedisService } from 'src/redis/redis.service';
import { PRESENCE_KEYS } from '../constants/presence-keys.constants';

@Injectable()
export class SessionPresenceService {
  constructor(private readonly redisService: RedisService) {}

  async handleNewSocket(
    sessionId: string,
    socket: Socket,
    server: Server,
  ): Promise<void> {
    const key = PRESENCE_KEYS.session(sessionId);

    const oldSocketId = await this.redisService.get<string | null>(key);

    if (oldSocketId && oldSocketId !== socket.id) {
      const oldSocket = server.sockets.sockets.get(oldSocketId);
      if (oldSocket && oldSocket.connected) {
        oldSocket.emit('forced_disconect');
        oldSocket.disconnect(true);
      }
    }

    await this.redisService.set(key, socket.id);
  }

  async clearSessionPresence(sessionId: string): Promise<void> {
    const key = PRESENCE_KEYS.session(sessionId);
    await this.redisService.delete(key);
  }

  async clearSessionPresenceIfOwnedBySocket(
    sessionId: string,
    socketId: string,
  ): Promise<boolean> {
    const key = PRESENCE_KEYS.session(sessionId);
    const currentSocketId = await this.redisService.get<string | null>(key);

    if (!currentSocketId || currentSocketId !== socketId) {
      return false;
    }

    await this.redisService.delete(key);
    return true;
  }

  async getSocketIdForSession(sessionId: string): Promise<string | null> {
    const key = PRESENCE_KEYS.session(sessionId);
    return this.redisService.get<string | null>(key);
  }
}
