import { Injectable } from '@nestjs/common';
import { UserPresenceService } from 'src/presence/services/user-presence.service';
import { MessageRealtimeStateService } from '../shared/message-realtime-state.service';
import type { RecipientContextMap } from '../../types/create-message.types';

@Injectable()
export class CreateMessageRecipientContextService {
  constructor(
    private readonly userPresenceService: UserPresenceService,
    private readonly messageRealtimeStateService: MessageRealtimeStateService,
  ) {}

  async build(
    recipientIds: string[],
    chatId: string,
  ): Promise<RecipientContextMap> {
    if (recipientIds.length === 0) {
      return new Map();
    }

    const contextEntries = await Promise.all(
      recipientIds.map(async (recipientId) => {
        const [isOnline, isViewingChat] = await Promise.all([
          this.userPresenceService.isUserOnline(recipientId),
          this.messageRealtimeStateService.isUserViewingChat(
            recipientId,
            chatId,
          ),
        ]);

        return [
          recipientId,
          {
            isOnline,
            isViewingChat,
          },
        ] as const;
      }),
    );

    return new Map(contextEntries);
  }
}
