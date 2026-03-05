import { ModerationService } from './moderation.service';
import { ModerateTextDto } from './dto/moderate-text.dto';
export declare class ModerationController {
    private readonly moderationService;
    constructor(moderationService: ModerationService);
    moderateText(body: ModerateTextDto): Promise<import("./types/moderation.types").ModerationResult<import("@moderation-api/sdk/resources/content.js").ContentSubmitResponse>>;
}
