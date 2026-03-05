import 'socket.io';

declare module 'socket.io' {
  interface SocketUserPayload {
    id: string;
    email: string;
    role: string;
    sessionId: string;
  }

  interface Socket {
    user?: SocketUserPayload;
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface RemoteSocket<ListenEvents, EmitEvents> {
    user?: SocketUserPayload;
  }
}
