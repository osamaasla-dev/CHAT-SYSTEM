import { ConfigService } from '@nestjs/config';
import { UploadImageParams, UploadImageResult } from '../types/media.types';
export declare class MediaUploadService {
    private readonly configService;
    private readonly logger;
    constructor(configService: ConfigService);
    execute(params: UploadImageParams): Promise<UploadImageResult>;
}
