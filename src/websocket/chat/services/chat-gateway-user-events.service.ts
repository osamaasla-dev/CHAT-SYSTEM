import { Injectable } from '@nestjs/common';
import type { Server, Socket } from 'socket.io';

type SocketAck = {
  status: 'success' | 'error';
  message?: string;
};

@Injectable()
export class ChatGatewayUserEventsService {
  handleUserUnblock(
    server: Server,
    socket: Socket,
    data: { userId: string },
  ): SocketAck {
    const { userId } = data;

    if (!userId) {
      return { status: 'error', message: 'userId is required' };
    }

    const currentUserId = socket.user!.id;
    server.to(`user:${userId}`).emit('user:unblock', {
      userId: currentUserId,
    });

    return { status: 'success' };
  }

  handleUserBlock(
    server: Server,
    socket: Socket,
    data: { userId: string },
  ): SocketAck {
    const { userId } = data;

    if (!userId) {
      return { status: 'error', message: 'userId is required' };
    }

    const currentUserId = socket.user!.id;
    server.to(`user:${userId}`).emit('user:block', {
      userId: currentUserId,
    });

    return { status: 'success' };
  }
}
