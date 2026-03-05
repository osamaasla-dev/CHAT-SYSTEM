import { UserPresenceService } from 'src/presence/services/user-presence.service';
import { MessageRealtimeStateService } from './message-realtime-state.service';
import type { RecipientContextMap } from '../types/create-message.types';
export declare class CreateMessageRecipientContextService {
    private readonly userPresenceService;
    private readonly messageRealtimeStateService;
    constructor(userPresenceService: UserPresenceService, messageRealtimeStateService: MessageRealtimeStateService);
    build(recipientIds: string[], chatId: string): Promise<RecipientContextMap>;
}
