import { Injectable } from '@nestjs/common';
import type { Socket } from 'socket.io';
import { BlocksService } from 'src/blocks/blocks.service';
import { ChatAccessService } from 'src/chats/services/shared/chat-access.service';
import { MessageRealtimeStateService } from 'src/messages/services/shared/message-realtime-state.service';
import { PrivacyService } from 'src/settings/features/privacy/privacy.service';

type SocketAck = {
  status: 'success' | 'error';
  message?: string;
};

@Injectable()
export class ChatGatewayPresenceRoomService {
  constructor(
    private readonly blocksService: BlocksService,
    private readonly privacyService: PrivacyService,
    private readonly chatAccessService: ChatAccessService,
    private readonly messageRealtimeStateService: MessageRealtimeStateService,
  ) {}

  async handlePresenceSubscribe(
    socket: Socket,
    data: { userId: string },
  ): Promise<SocketAck> {
    const userId = data.userId?.trim() ?? '';
    const currentUserId = socket.user?.id?.trim() ?? '';

    if (!userId) {
      return { status: 'error', message: 'userId is required' };
    }

    if (!currentUserId) {
      return { status: 'error', message: 'UNAUTHORIZED' };
    }

    const hasBlock = await this.blocksService.hasBlockBetweenUsers(
      currentUserId,
      userId,
    );

    if (hasBlock) {
      return { status: 'error', message: 'blocked' };
    }

    const [targetPresenceHidden, currentPresenceHidden] = await Promise.all([
      this.privacyService.isPresenceHidden(userId),
      this.privacyService.isPresenceHidden(currentUserId),
    ]);

    if (targetPresenceHidden || currentPresenceHidden) {
      return { status: 'error', message: 'presence_hidden' };
    }

    await socket.join(`chat:presence:user:${userId}`);
    return { status: 'success' };
  }

  async handlePresenceUnsubscribe(
    socket: Socket,
    data: { userId: string },
  ): Promise<SocketAck> {
    const userId = data.userId?.trim() ?? '';

    if (!userId) {
      return { status: 'error', message: 'userId is required' };
    }

    await socket.leave(`chat:presence:user:${userId}`);
    return { status: 'success' };
  }

  async handleChatJoin(
    socket: Socket,
    data: { chatId: string },
  ): Promise<SocketAck> {
    const chatId = data.chatId?.trim() ?? '';

    if (!chatId) {
      return { status: 'error', message: 'chatId is required' };
    }

    const userId = socket.user?.id?.trim() ?? '';
    if (!userId) {
      return { status: 'error', message: 'UNAUTHORIZED' };
    }

    await this.chatAccessService.getChatWithParticipantsForUser(chatId, userId);
    await socket.join(`chat:room:${chatId}`);
    await this.messageRealtimeStateService.openChatView(
      userId,
      chatId,
      socket.id,
    );

    return { status: 'success' };
  }

  async handleChatLeave(
    socket: Socket,
    data: { chatId: string },
  ): Promise<SocketAck> {
    const chatId = data.chatId?.trim() ?? '';

    if (!chatId) {
      return { status: 'error', message: 'chatId is required' };
    }

    const userId = socket.user?.id?.trim() ?? '';
    if (!userId) {
      return { status: 'error', message: 'UNAUTHORIZED' };
    }

    await socket.leave(`chat:room:${chatId}`);
    await this.messageRealtimeStateService.closeChatView(
      userId,
      chatId,
      socket.id,
    );

    return { status: 'success' };
  }

  async handleChatTyping(
    socket: Socket,
    data: { chatId: string; isTyping: boolean },
  ): Promise<SocketAck> {
    const chatId = data.chatId?.trim() ?? '';
    const { isTyping } = data;

    if (!chatId || typeof isTyping !== 'boolean') {
      return { status: 'error', message: 'invalid payload' };
    }

    const userId = socket.user?.id?.trim() ?? '';
    if (!userId) {
      return { status: 'error', message: 'UNAUTHORIZED' };
    }

    const chat = await this.chatAccessService.getChatWithParticipantsForUser(
      chatId,
      userId,
    );

    if (chat.type === 'PRIVATE') {
      const otherParticipant = chat.participants.find(
        (participant) => participant.userId !== userId,
      );

      if (otherParticipant) {
        const hasBlock = await this.blocksService.hasBlockBetweenUsers(
          userId,
          otherParticipant.userId,
        );

        if (hasBlock) {
          return { status: 'error', message: 'BLOCKED' };
        }
      }
    }

    socket.to(`chat:room:${chatId}`).emit('chat:typing', {
      chatId,
      userId,
      isTyping,
    });

    return { status: 'success' };
  }
}
