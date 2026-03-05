import { ModerationClientService } from './moderation-client.service';
import { ModerationResult } from '../types/moderation.types';
export declare class TextModerationService {
    private readonly moderationClient;
    private readonly logger;
    constructor(moderationClient: ModerationClientService);
    moderate(text: string): Promise<ModerationResult>;
}
