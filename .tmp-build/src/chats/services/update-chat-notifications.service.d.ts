import { ChatParticipantRepository } from '../repositories/chat-participant.repository';
import { RateLimitService } from 'src/common/services/rate-limit.service';
export declare class UpdateChatNotificationsService {
    private readonly chatParticipantRepository;
    private readonly rateLimitService;
    private readonly logger;
    constructor(chatParticipantRepository: ChatParticipantRepository, rateLimitService: RateLimitService);
    execute(userId: string, chatId: string, mute: boolean, muteUntilIso: string | null, muteForever?: boolean): Promise<void>;
}
