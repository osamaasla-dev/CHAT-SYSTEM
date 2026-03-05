import { ModerationClientService } from './moderation-client.service';
import { ImageModerationParams, ModerationResult } from '../types/moderation.types';
export declare class ImageModerationService {
    private readonly moderationClient;
    private readonly logger;
    constructor(moderationClient: ModerationClientService);
    moderate(params: ImageModerationParams): Promise<ModerationResult>;
}
