import { ImageModerationParams, ModerationResult } from './types/moderation.types';
import { TextModerationService } from './services/text-moderation.service';
import { ImageModerationService } from './services/image-moderation.service';
export declare class ModerationService {
    private readonly textModerationService;
    private readonly imageModerationService;
    constructor(textModerationService: TextModerationService, imageModerationService: ImageModerationService);
    moderateText(text: string): Promise<ModerationResult>;
    moderateImage(params: ImageModerationParams): Promise<ModerationResult>;
}
