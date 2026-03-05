export const PRESENCE_KEYS = {
  session: (sessionId: string) => `presence:session:${sessionId}`,
  userSessions: (userId: string) => `presence:user:${userId}:sessions`,
  userState: (userId: string) => `presence:user:${userId}:state`,
} as const;
