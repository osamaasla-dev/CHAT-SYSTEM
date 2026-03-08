import { Injectable } from '@nestjs/common';
import type {
  BuildMessageListItemInput,
  CreateMessageResult,
  CreatedMessageShape,
  RecipientContextMap,
} from '../../types/create-message.types';
import type {
  MessageListItem,
  MessageRealtimeTarget,
} from '../../types/message-realtime.types';

@Injectable()
export class CreateMessagePresentationService {
  buildResult(params: {
    message: CreatedMessageShape;
    senderId: string;
    recipientIds: string[];
    recipientContext: RecipientContextMap;
    senderTicks: {
      visibleTicks: 1 | 2;
      isBlue: boolean;
    };
  }): CreateMessageResult {
    const { message, senderId, recipientIds, recipientContext, senderTicks } =
      params;

    const senderMessage = this.toMessageListItem({
      id: message.id,
      chatId: message.chatId,
      senderId: message.senderId,
      clientMessageId: message.clientMessageId,
      content: message.content,
      contentType: message.contentType,
      reactions: [],
      createdAt: message.createdAt,
      editedAt: message.editedAt,
      isDeleted: false,
      isOwn: true,
      isUnread: false,
      ticks: senderTicks,
    });

    const realtimeTargets: MessageRealtimeTarget[] = [
      {
        userId: senderId,
        message: senderMessage,
      },
      ...recipientIds.map((recipientId) => {
        const context = recipientContext.get(recipientId);

        return {
          userId: recipientId,
          message: this.toMessageListItem({
            id: message.id,
            chatId: message.chatId,
            senderId: message.senderId,
            clientMessageId: message.clientMessageId,
            content: message.content,
            contentType: message.contentType,
            reactions: [],
            createdAt: message.createdAt,
            editedAt: message.editedAt,
            isDeleted: false,
            isOwn: false,
            isUnread: !context?.isViewingChat,
            ticks: {
              visibleTicks: 1,
              isBlue: false,
            },
          }),
        };
      }),
    ];

    return {
      message: senderMessage,
      realtimeTargets,
      notificationTargets: [],
      chatId: message.chatId,
      senderId,
    };
  }

  private toMessageListItem(input: BuildMessageListItemInput): MessageListItem {
    return {
      id: input.id,
      chatId: input.chatId,
      senderId: input.senderId,
      clientMessageId: input.clientMessageId,
      content: input.content,
      contentType: input.contentType,
      reactions: input.reactions,
      createdAt: input.createdAt.toISOString(),
      editedAt: input.editedAt?.toISOString() ?? null,
      isDeleted: input.isDeleted,
      isOwn: input.isOwn,
      isUnread: input.isUnread,
      ticks: input.ticks,
    };
  }
}
