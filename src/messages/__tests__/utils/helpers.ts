import type { ChatListItem } from 'src/chats/types/chat.types';

export const delay = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));

export const normalizeQuery = (
  query: Record<string, string | number | undefined>,
) =>
  Object.fromEntries(
    Object.entries(query).filter(([, value]) => value !== undefined),
  );

export const findChatItem = (items: ChatListItem[], chatId: string) => {
  const item = items.find((entry) => entry.id === chatId);
  if (!item) {
    throw new Error(`Chat ${chatId} not found in list`);
  }
  return item;
};
