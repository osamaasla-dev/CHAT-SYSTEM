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
    const normalizedSessionId = sessionId.trim();
    if (!normalizedSessionId) {
      return;
    }

    const key = PRESENCE_KEYS.session(normalizedSessionId);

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
    const normalizedSessionId = sessionId.trim();
    if (!normalizedSessionId) {
      return;
    }

    const key = PRESENCE_KEYS.session(normalizedSessionId);
    await this.redisService.delete(key);
  }

  async clearSessionPresenceIfOwnedBySocket(
    sessionId: string,
    socketId: string,
  ): Promise<boolean> {
    const normalizedSessionId = sessionId.trim();
    if (!normalizedSessionId || !socketId) {
      return false;
    }

    const key = PRESENCE_KEYS.session(normalizedSessionId);
    const currentSocketId = await this.redisService.get<string | null>(key);

    if (!currentSocketId || currentSocketId !== socketId) {
      return false;
    }

    await this.redisService.delete(key);
    return true;
  }

  async getSocketIdForSession(sessionId: string): Promise<string | null> {
    const normalizedSessionId = sessionId.trim();
    if (!normalizedSessionId) {
      return null;
    }

    const key = PRESENCE_KEYS.session(normalizedSessionId);
    return this.redisService.get<string | null>(key);
  }
}
