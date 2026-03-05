export const CHAT_RATE_LIMITS = {
  deleteChat: {
    keyPrefix: 'chats:delete',
    limit: 30,
    windowSeconds: 60,
  },
  clearChat: {
    keyPrefix: 'chats:clear',
    limit: 30,
    windowSeconds: 60,
  },
  muteChat: {
    keyPrefix: 'chats:mute',
    limit: 60,
    windowSeconds: 60,
  },
} as const;
