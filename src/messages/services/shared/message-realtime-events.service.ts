import { Injectable, Logger } from '@nestjs/common';
import type { Server } from 'socket.io';
import type {
  MessageDeletedRealtimeUpdate,
  MessageEditedRealtimeUpdate,
  MessageReactionRealtimeUpdate,
  MessageReceiptRealtimeUpdate,
  MessageRealtimeTarget,
} from '../../types/message-realtime.types';

@Injectable()
export class MessageRealtimeEventsService {
  private readonly logger = new Logger(MessageRealtimeEventsService.name);
  private server: Server | null = null;

  bindServer(server: Server): void {
    this.server = server;
  }

  emitMessageCreated(payload: {
    chatId: string;
    realtimeTargets: MessageRealtimeTarget[];
  }): void {
    if (!this.server) {
      this.logger.debug(
        'Skipping message:new emit because socket server is not bound',
      );
      return;
    }

    for (const target of payload.realtimeTargets) {
      this.server.to(`user:${target.userId}`).emit('message:new', {
        chatId: payload.chatId,
        message: target.message,
      });
    }
  }

  emitReceiptUpdates(updates: MessageReceiptRealtimeUpdate[]): void {
    if (!this.server) {
      this.logger.debug(
        'Skipping message:receipt:update emit because socket server is not bound',
      );
      return;
    }

    for (const update of updates) {
      if (update.messageIds.length === 0) {
        continue;
      }

      this.server
        .to(`user:${update.targetUserId}`)
        .emit('message:receipt:update', {
          chatId: update.chatId,
          messageIds: update.messageIds,
          ticks: update.ticks,
        });
    }
  }

  emitMessageDeleted(updates: MessageDeletedRealtimeUpdate[]): void {
    if (!this.server) {
      this.logger.debug(
        'Skipping message:deleted emit because socket server is not bound',
      );
      return;
    }

    for (const update of updates) {
      this.server.to(`user:${update.targetUserId}`).emit('message:deleted', {
        chatId: update.chatId,
        messageId: update.messageId,
        deletedAt: update.deletedAt,
      });
    }
  }

  emitMessageEdited(updates: MessageEditedRealtimeUpdate[]): void {
    if (!this.server) {
      this.logger.debug(
        'Skipping message:edited emit because socket server is not bound',
      );
      return;
    }

    for (const update of updates) {
      this.server.to(`user:${update.targetUserId}`).emit('message:edited', {
        chatId: update.chatId,
        messageId: update.messageId,
        content: update.content,
        editedAt: update.editedAt,
      });
    }
  }

  emitMessageReactionUpdated(updates: MessageReactionRealtimeUpdate[]): void {
    if (!this.server) {
      this.logger.debug(
        'Skipping message:reaction:updated emit because socket server is not bound',
      );
      return;
    }

    for (const update of updates) {
      this.server
        .to(`user:${update.targetUserId}`)
        .emit('message:reaction:updated', {
          chatId: update.chatId,
          messageId: update.messageId,
          reactions: update.reactions,
        });
    }
  }
}
