import { BadRequestException, Injectable, Logger } from '@nestjs/common';
// import { randomUUID } from 'node:crypto';
import { MediaType, MediaContext } from '@prisma/client';
import { RateLimitService } from 'src/common/services/rate-limit.service';
import { MEDIA_RATE_LIMITS } from '../media.constants';
import { MediaUploadService } from './media-upload.service';
import { MediaRepository } from '../repositories/media.repository';
import { MediaAssetDeleteService } from './media-asset-delete.service';
// import { ImageModerationService } from 'src/moderation/services/image-moderation.service';
// import { evaluateContentSeverity } from 'src/moderation/utils/moderation-threshold.util';
import type {
  UploadImageParams,
  ModeratedUploadResult,
} from '../types/media.types';

@Injectable()
export class ModeratedMediaUploadService {
  private readonly logger = new Logger(ModeratedMediaUploadService.name);

  constructor(
    private readonly mediaUploadService: MediaUploadService,
    private readonly mediaRepository: MediaRepository,
    private readonly mediaAssetDeleteService: MediaAssetDeleteService,
    private readonly rateLimitService: RateLimitService,
    // private readonly imageModerationService: ImageModerationService,
  ) {}

  async execute(
    params: UploadImageParams & {
      authorId: string;
      metadata?: Record<string, unknown>;
    },
  ): Promise<ModeratedUploadResult> {
    const authorId = params.authorId.trim();
    const folder = params.folder?.trim() || 'CHAT-SYSTEM';

    if (!authorId) {
      throw new BadRequestException('INVALID_AUTHOR_ID');
    }

    const { keyPrefix, limit, windowSeconds } = MEDIA_RATE_LIMITS.upload;
    await this.rateLimitService.enforceRateLimit({
      keyPrefix,
      identifier: authorId,
      limit,
      windowSeconds,
      logContext: `media:upload userId=${authorId}`,
    });

    this.logger.log(`Uploading moderated image for author ${authorId} started`);

    const upload = await this.mediaUploadService.execute({
      stream: params.stream,
      folder,
    });

    try {
      // const moderation = await this.imageModerationService.moderate({
      //   url: upload.url,
      //   contentId: randomUUID(),
      //   authorId: params.authorId,
      //   metadata: params.metadata,
      // });

      // const severityScore =
      //   (moderation.evaluation as { severity?: number } | undefined)
      //     ?.severity ?? 0;
      // const decision = evaluateContentSeverity(severityScore, 'image');

      // if (moderation.flagged || decision === 'rejected') {
      //   await this.mediaAssetDeleteService
      //     .deleteByPublicId(upload.publicId)
      //     .catch(() => undefined);
      //   this.logger.warn(`Media moderation rejected`, moderation);
      //   throw new BadRequestException('REJECTED');
      // }

      const media = await this.mediaRepository.create({
        ownerId: authorId,
        type: MediaType.IMAGE,
        context: MediaContext.TEMP,
        publicId: upload.publicId,
      });
      this.logger.log(
        `Uploading moderated image for author ${authorId} success`,
      );
      return { mediaId: media.id, publicId: media.publicId };
    } catch (error) {
      if (upload.publicId) {
        await this.mediaAssetDeleteService
          .deleteByPublicId(upload.publicId)
          .catch(() => undefined);
      }
      const errorMessage =
        error instanceof Error ? error.message : 'UNKNOWN_ERROR';
      this.logger.warn(`Media moderation failed: ${errorMessage}`);

      if (error instanceof BadRequestException) {
        throw error;
      }

      throw new BadRequestException('FAILED');
    }
  }
}
