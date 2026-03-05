import { ConfigService } from '@nestjs/config';
interface GenerateMediaUrlParams {
    publicId: string;
}
interface GenerateMediaUrlResult {
    url: string;
    expiresAt: Date;
}
export declare class MediaUrlService {
    private readonly configService;
    private readonly ttlSeconds;
    constructor(configService: ConfigService);
    generateUrl(params: GenerateMediaUrlParams): GenerateMediaUrlResult;
}
export {};
