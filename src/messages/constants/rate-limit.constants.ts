export const MESSAGE_RATE_LIMITS = {
  createMessage: {
    keyPrefix: 'messages:create',
    limit: 60,
    windowSeconds: 60,
  },
  deleteMessage: {
    keyPrefix: 'messages:delete',
    limit: 30,
    windowSeconds: 60,
  },
  editMessage: {
    keyPrefix: 'messages:edit',
    limit: 40,
    windowSeconds: 60,
  },
  reactMessage: {
    keyPrefix: 'messages:react',
    limit: 120,
    windowSeconds: 60,
  },
} as const;
