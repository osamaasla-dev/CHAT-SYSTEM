export const NOTIFICATION_RATE_LIMITS = {
  getUnreadCount: {
    keyPrefix: 'notifications:unread-count',
    limit: 1200,
    windowSeconds: 60,
  },
} as const;
