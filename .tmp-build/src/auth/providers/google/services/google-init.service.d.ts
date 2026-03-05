import { ConfigService } from '@nestjs/config';
import { RedisService } from 'src/redis/redis.service';
export interface GoogleLoginResponse {
    authorizationUrl: string;
}
export declare class GoogleInitService {
    private readonly configService;
    private readonly redisService;
    private readonly logger;
    constructor(configService: ConfigService, redisService: RedisService);
    execute(): Promise<GoogleLoginResponse>;
}
