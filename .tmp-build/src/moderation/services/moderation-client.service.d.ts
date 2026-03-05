import { ConfigService } from '@nestjs/config';
import ModerationAPI from '@moderation-api/sdk';
export declare class ModerationClientService {
    private readonly configService;
    private readonly logger;
    private readonly moderationApi;
    constructor(configService: ConfigService);
    getClient(): ModerationAPI;
}
