import { MediaUploadService } from './media-upload.service';
import { MediaRepository } from '../repositories/media.repository';
import { MediaAssetDeleteService } from './media-asset-delete.service';
import type { UploadImageParams, ModeratedUploadResult } from '../types/media.types';
export declare class ModeratedMediaUploadService {
    private readonly mediaUploadService;
    private readonly mediaRepository;
    private readonly mediaAssetDeleteService;
    private readonly logger;
    constructor(mediaUploadService: MediaUploadService, mediaRepository: MediaRepository, mediaAssetDeleteService: MediaAssetDeleteService);
    execute(params: UploadImageParams & {
        authorId: string;
        metadata?: Record<string, unknown>;
    }): Promise<ModeratedUploadResult>;
}
