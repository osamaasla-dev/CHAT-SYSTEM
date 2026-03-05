import type {
  MessageReactionItem,
  MessageReactionRealtimeUpdate,
} from './message-realtime.types';

export type ToggleMessageReactionAction = 'ADDED' | 'REMOVED';

export type ToggleMessageReactionResult = {
  messageId: string;
  chatId: string;
  emoji: string;
  action: ToggleMessageReactionAction;
  reactions: MessageReactionItem[];
  realtimeUpdates: MessageReactionRealtimeUpdate[];
};
