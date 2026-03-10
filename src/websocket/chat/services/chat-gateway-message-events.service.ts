import { HttpException, Injectable } from '@nestjs/common';
import type { Socket } from 'socket.io';
import { MarkMessagesSeenService } from 'src/messages/services/mark-messages-seen/mark-messages-seen.service';
import { MessageRealtimeEventsService } from 'src/messages/services/shared/message-realtime-events.service';
import { SyncDeliveredMessagesService } from 'src/messages/services/sync-delivered-messages/sync-delivered-messages.service';

type MessageSeenSuccessAck = {
  status: 'success';
  data: {
    updatedCount: number;
    messageIds: string[];
  };
};

type MessageSyncDeliveredSuccessAck = {
  status: 'success';
  data: {
    updatedCount: number;
    messageIds: string[];
  };
};

type MessageErrorAck = {
  status: 'error';
  message: string;
};

@Injectable()
export class ChatGatewayMessageEventsService {
  constructor(
    private readonly markMessagesSeenService: MarkMessagesSeenService,
    private readonly syncDeliveredMessagesService: SyncDeliveredMessagesService,
    private readonly messageRealtimeEventsService: MessageRealtimeEventsService,
  ) {}

  async handleMessageSeen(
    socket: Socket,
    data: { chatId: string },
  ): Promise<MessageSeenSuccessAck | MessageErrorAck> {
    const chatId = data.chatId?.trim() ?? '';
    const userId = socket.user?.id?.trim() ?? '';

    if (!userId) {
      return { status: 'error', message: 'UNAUTHORIZED' };
    }

    if (!chatId) {
      return { status: 'error', message: 'chatId is required' };
    }

    try {
      const result = await this.markMessagesSeenService.execute({
        chatId,
        userId,
      });

      this.messageRealtimeEventsService.emitReceiptUpdates(
        result.realtimeUpdates,
      );

      return {
        status: 'success',
        data: {
          updatedCount: result.updatedCount,
          messageIds: result.messageIds,
        },
      };
    } catch (error) {
      return {
        status: 'error',
        message: this.resolveWsErrorMessage(error),
      };
    }
  }

  async handleSyncDelivered(
    socket: Socket,
  ): Promise<MessageSyncDeliveredSuccessAck | MessageErrorAck> {
    const userId = socket.user?.id?.trim() ?? '';
    if (!userId) {
      return { status: 'error', message: 'UNAUTHORIZED' };
    }

    try {
      const result = await this.syncDeliveredMessagesService.execute(userId);
      this.messageRealtimeEventsService.emitReceiptUpdates(
        result.realtimeUpdates,
      );

      return {
        status: 'success',
        data: {
          updatedCount: result.updatedCount,
          messageIds: result.messageIds,
        },
      };
    } catch (error) {
      return {
        status: 'error',
        message: this.resolveWsErrorMessage(error),
      };
    }
  }

  private resolveWsErrorMessage(error: unknown): string {
    if (error instanceof HttpException) {
      const response = error.getResponse();

      if (typeof response === 'string') {
        return response;
      }

      if (typeof response === 'object' && response && 'message' in response) {
        const message = (response as { message?: unknown }).message;
        if (typeof message === 'string') {
          return message;
        }

        if (Array.isArray(message) && typeof message[0] === 'string') {
          return message[0];
        }
      }
    }

    if (error instanceof Error && error.message) {
      return error.message;
    }

    return 'FAILED';
  }
}
