import { Prisma } from '@prisma/client';
import { DeleteImageResult } from '../types/media.types';
import { MediaRepository } from '../repositories/media.repository';
import { MediaAssetDeleteService } from './media-asset-delete.service';
export declare class MediaDeleteService {
    private readonly mediaRepository;
    private readonly mediaAssetDeleteService;
    private readonly logger;
    constructor(mediaRepository: MediaRepository, mediaAssetDeleteService: MediaAssetDeleteService);
    execute(params: {
        mediaId: string;
        tx?: Prisma.TransactionClient;
    }): Promise<DeleteImageResult>;
}
