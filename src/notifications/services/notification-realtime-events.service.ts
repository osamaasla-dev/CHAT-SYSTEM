import { Injectable, Logger } from '@nestjs/common';
import type { Server } from 'socket.io';
import type { NotificationRealtimeTarget } from '../types/notification.types';

@Injectable()
export class NotificationRealtimeEventsService {
  private readonly logger = new Logger(NotificationRealtimeEventsService.name);
  private server: Server | null = null;

  bindServer(server: Server): void {
    this.server = server;
  }

  emitCreated(targets: NotificationRealtimeTarget[]): void {
    if (!this.server) {
      this.logger.debug(
        'Skipping notification:new emit because socket server is not bound',
      );
      return;
    }

    const dedupedTargets = new Map<string, NotificationRealtimeTarget>();
    for (const target of targets) {
      dedupedTargets.set(target.userId, target);
    }

    for (const target of dedupedTargets.values()) {
      this.server.to(`user:${target.userId}`).emit('notification:new', {
        notification: target.notification,
        unreadCount: target.unreadCount,
      });
    }
  }

  emitUnreadCountUpdated(params: {
    userId: string;
    unreadCount: number;
  }): void {
    if (!this.server) {
      this.logger.debug(
        'Skipping notification:unread-count emit because socket server is not bound',
      );
      return;
    }

    this.server.to(`user:${params.userId}`).emit('notification:unread-count', {
      unreadCount: params.unreadCount,
    });
  }
}
