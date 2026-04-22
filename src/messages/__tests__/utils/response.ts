import type { ChatListItem, ChatListResult } from 'src/chats/types/chat.types';
import type { DeleteMessageResult } from 'src/messages/types/delete-message.types';
import type { EditMessageResult } from 'src/messages/types/edit-message.types';
import type { GetChatMessagesResult } from 'src/messages/types/get-chat-messages.types';
import type { ToggleMessageReactionResult } from 'src/messages/types/toggle-message-reaction.types';
import type {
  MessageListItem,
  MessageReactionItem,
  MessageTickState,
} from 'src/messages/types/message-realtime.types';
import { isRecord, parseJson } from 'src/auth/__tests__/utils';

type SuccessResponse<T> = {
  status: 'success';
  data: T;
};

const isSuccessResponse = (
  value: unknown,
): value is SuccessResponse<unknown> => {
  if (!isRecord(value)) return false;
  if (value.status !== 'success') return false;
  return 'data' in value;
};

export const expectSuccessResponse = <T>(text: string): SuccessResponse<T> => {
  const parsed = parseJson(text);
  expect(isSuccessResponse(parsed)).toBe(true);

  if (!isSuccessResponse(parsed)) {
    throw new Error('Expected success response');
  }

  return parsed as SuccessResponse<T>;
};

const isString = (value: unknown): value is string => typeof value === 'string';
const isNumber = (value: unknown): value is number => typeof value === 'number';
const isBoolean = (value: unknown): value is boolean =>
  typeof value === 'boolean';
const isNullableString = (value: unknown): value is string | null =>
  value === null || typeof value === 'string';

const isMessageTickState = (value: unknown): value is MessageTickState => {
  if (!isRecord(value)) return false;
  return (
    (value.visibleTicks === 1 || value.visibleTicks === 2) &&
    isBoolean(value.isBlue)
  );
};

const isMessageReactionItem = (
  value: unknown,
): value is MessageReactionItem => {
  if (!isRecord(value)) return false;
  return (
    isString(value.emoji) &&
    isNumber(value.count) &&
    isBoolean(value.reactedByMe)
  );
};

const isMessageListItem = (value: unknown): value is MessageListItem => {
  if (!isRecord(value)) return false;
  return (
    isString(value.id) &&
    isString(value.chatId) &&
    isString(value.senderId) &&
    (isString(value.clientMessageId) || value.clientMessageId === null) &&
    (isString(value.content) || value.content === null) &&
    isString(value.contentType) &&
    Array.isArray(value.reactions) &&
    value.reactions.every((reaction) => isMessageReactionItem(reaction)) &&
    isString(value.createdAt) &&
    (isString(value.editedAt) || value.editedAt === null) &&
    isBoolean(value.isDeleted) &&
    isBoolean(value.isOwn) &&
    isBoolean(value.isUnread) &&
    isMessageTickState(value.ticks)
  );
};

const isChatMessagesResult = (
  value: unknown,
): value is GetChatMessagesResult => {
  if (!isRecord(value)) return false;
  if (!Array.isArray(value.items)) return false;
  if (!isRecord(value.meta)) return false;
  if (!isNumber(value.meta.limit)) return false;
  if (!isNullableString(value.meta.nextCursor)) return false;
  return value.items.every((item) => isMessageListItem(item));
};

const isChatListItem = (value: unknown): value is ChatListItem => {
  if (!isRecord(value)) return false;
  if (!isString(value.id)) return false;
  if (!isString(value.createdAt)) return false;
  if (!isBoolean(value.notificationsMuted)) return false;
  if (!isNullableString(value.muteUntil)) return false;
  if (!isNumber(value.unreadCount)) return false;
  if (!isRecord(value.otherUser)) return false;

  const otherUser = value.otherUser;
  return (
    isString(otherUser.id) &&
    isString(otherUser.name) &&
    isString(otherUser.username) &&
    isNullableString(otherUser.avatarUrl) &&
    (isString(otherUser.status) || otherUser.status === null) &&
    isBoolean(otherUser.isBlockedByMe) &&
    isBoolean(otherUser.isBlockedByOther)
  );
};

const isChatListResult = (value: unknown): value is ChatListResult => {
  if (!isRecord(value)) return false;
  if (!Array.isArray(value.items)) return false;
  if (!isRecord(value.meta)) return false;
  if (!isNumber(value.meta.limit)) return false;
  if (!isNullableString(value.meta.nextCursor)) return false;

  return value.items.every((item) => isChatListItem(item));
};

const isEditMessageResult = (value: unknown): value is EditMessageResult => {
  if (!isRecord(value)) return false;
  return (
    isString(value.messageId) &&
    isString(value.chatId) &&
    isString(value.content) &&
    isString(value.editedAt)
  );
};

const isDeleteMessageResult = (
  value: unknown,
): value is DeleteMessageResult => {
  if (!isRecord(value)) return false;
  return (
    isString(value.messageId) &&
    isString(value.chatId) &&
    isString(value.deletedAt)
  );
};

const isToggleReactionResult = (
  value: unknown,
): value is ToggleMessageReactionResult => {
  if (!isRecord(value)) return false;
  if (!isString(value.messageId)) return false;
  if (!isString(value.chatId)) return false;
  if (!isString(value.emoji)) return false;
  if (value.action !== 'ADDED' && value.action !== 'REMOVED') return false;
  if (!Array.isArray(value.reactions)) return false;
  return value.reactions.every((item) => isMessageReactionItem(item));
};

export const expectCreateMessageResponse = (text: string): MessageListItem => {
  const response = expectSuccessResponse<unknown>(text);

  if (!isRecord(response.data) || !('message' in response.data)) {
    throw new Error('Expected create message response');
  }

  const message = response.data.message;
  expect(isMessageListItem(message)).toBe(true);

  if (!isMessageListItem(message)) {
    throw new Error('Expected message payload');
  }

  return message;
};

export const expectEditMessageResponse = (text: string): EditMessageResult => {
  const response = expectSuccessResponse<unknown>(text);
  expect(isEditMessageResult(response.data)).toBe(true);

  if (!isEditMessageResult(response.data)) {
    throw new Error('Expected edit message response');
  }

  return response.data;
};

export const expectDeleteMessageResponse = (
  text: string,
): DeleteMessageResult => {
  const response = expectSuccessResponse<unknown>(text);
  expect(isDeleteMessageResult(response.data)).toBe(true);

  if (!isDeleteMessageResult(response.data)) {
    throw new Error('Expected delete message response');
  }

  return response.data;
};

export const expectToggleReactionResponse = (
  text: string,
): ToggleMessageReactionResult => {
  const response = expectSuccessResponse<unknown>(text);
  expect(isToggleReactionResult(response.data)).toBe(true);

  if (!isToggleReactionResult(response.data)) {
    throw new Error('Expected toggle reaction response');
  }

  return response.data;
};

export const expectChatMessagesResponse = (
  text: string,
): GetChatMessagesResult => {
  const response = expectSuccessResponse<unknown>(text);
  expect(isChatMessagesResult(response.data)).toBe(true);

  if (!isChatMessagesResult(response.data)) {
    throw new Error('Expected chat messages response');
  }

  return response.data;
};

export const expectChatListResponse = (text: string): ChatListResult => {
  const response = expectSuccessResponse<unknown>(text);
  expect(isChatListResult(response.data)).toBe(true);

  if (!isChatListResult(response.data)) {
    throw new Error('Expected chat list response');
  }

  return response.data;
};
