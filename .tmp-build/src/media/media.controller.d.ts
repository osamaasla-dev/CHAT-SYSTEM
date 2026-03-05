import type { FastifyRequest } from 'fastify';
import { ModeratedMediaUploadService } from './services/moderated-media-upload.service';
import type { CurrentUserType } from 'src/auth/types/auth.types';
export declare class MediaController {
    private readonly moderatedMediaUploadService;
    constructor(moderatedMediaUploadService: ModeratedMediaUploadService);
    uploadImage(request: FastifyRequest, user: CurrentUserType): Promise<import("./types/media.types").ModeratedUploadResult>;
}
