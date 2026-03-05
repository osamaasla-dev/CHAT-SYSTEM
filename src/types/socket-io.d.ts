import type { CurrentUserType } from 'src/auth/types/auth.types';

declare module 'socket.io' {
  interface Socket {
    user?: CurrentUserType;
  }
}
