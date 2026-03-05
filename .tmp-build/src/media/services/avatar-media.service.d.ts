import { Prisma } from '@prisma/client';
import { MediaRepository } from '../repositories/media.repository';
import { MediaDeleteService } from './media-delete.service';
import type { UseMediaForAvatarParams, UseMediaForAvatarResult } from '../types/media.types';
export declare class AvatarMediaService {
    private readonly mediaRepository;
    private readonly mediaDeleteService;
    private readonly logger;
    constructor(mediaRepository: MediaRepository, mediaDeleteService: MediaDeleteService);
    useMediaForAvatar(params: UseMediaForAvatarParams & {
        tx?: Prisma.TransactionClient;
    }): Promise<UseMediaForAvatarResult>;
}
