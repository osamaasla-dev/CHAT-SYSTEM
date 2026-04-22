import type {
  ChatListItem,
  ChatListResult,
  PrivateChatResponse,
} from 'src/chats/types/chat.types';
import type { GetChatMessagesResult } from 'src/messages/types/get-chat-messages.types';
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

const isPrivateChatResponse = (
  value: unknown,
): value is PrivateChatResponse => {
  if (!isRecord(value)) return false;
  if (!isString(value.id)) return false;
  if (!isString(value.createdAt)) return false;
  if (!isBoolean(value.notificationsMuted)) return false;
  if (!isNullableString(value.muteUntil)) return false;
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

const isChatListLastMessage = (
  value: unknown,
): value is NonNullable<ChatListItem['lastMessage']> => {
  if (!isRecord(value)) return false;
  return (
    isString(value.id) &&
    isString(value.senderId) &&
    (isString(value.content) || value.content === null) &&
    isString(value.contentType) &&
    isString(value.createdAt) &&
    isBoolean(value.isDeleted) &&
    isRecord(value.ticks)
  );
};

const isChatListItem = (value: unknown): value is ChatListItem => {
  if (!isRecord(value)) return false;
  if (!isString(value.id)) return false;
  if (!isString(value.createdAt)) return false;
  if (!isBoolean(value.notificationsMuted)) return false;
  if (!isNullableString(value.muteUntil)) return false;
  if (!isNumber(value.unreadCount)) return false;
  if (value.lastMessage !== null && !isChatListLastMessage(value.lastMessage)) {
    return false;
  }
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

const isChatMessagesResult = (
  value: unknown,
): value is GetChatMessagesResult => {
  if (!isRecord(value)) return false;
  if (!Array.isArray(value.items)) return false;
  if (!isRecord(value.meta)) return false;
  if (!isNumber(value.meta.limit)) return false;
  if (!isNullableString(value.meta.nextCursor)) return false;
  return true;
};

export const expectPrivateChatResponse = (
  text: string,
): PrivateChatResponse => {
  const response = expectSuccessResponse<unknown>(text);
  expect(isPrivateChatResponse(response.data)).toBe(true);

  if (!isPrivateChatResponse(response.data)) {
    throw new Error('Expected private chat response');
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
