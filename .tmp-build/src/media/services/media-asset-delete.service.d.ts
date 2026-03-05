import { ConfigService } from '@nestjs/config';
import { DeleteImageResult } from '../types/media.types';
export declare class MediaAssetDeleteService {
    private readonly configService;
    private readonly logger;
    constructor(configService: ConfigService);
    deleteByPublicId(publicId: string): Promise<DeleteImageResult>;
}
