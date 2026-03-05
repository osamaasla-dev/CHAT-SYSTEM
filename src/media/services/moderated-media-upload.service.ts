import { BadRequestException, Injectable, Logger } from '@nestjs/common';
// import { randomUUID } from 'node:crypto';
import { MediaType, MediaContext } from '@prisma/client';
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
    // private readonly imageModerationService: ImageModerationService,
  ) {}

  async execute(
    params: UploadImageParams & {
      authorId: string;
      metadata?: Record<string, unknown>;
    },
  ): Promise<ModeratedUploadResult> {
    this.logger.log(
      `Uploading moderated image for author ${params.authorId} started`,
    );

    const upload = await this.mediaUploadService.execute({
      stream: params.stream,
      folder: params.folder,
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
        ownerId: params.authorId,
        type: MediaType.IMAGE,
        context: MediaContext.TEMP,
        publicId: upload.publicId,
      });
      this.logger.log(
        `Uploading moderated image for author ${params.authorId} success`,
      );
      return { mediaId: media.id, publicId: media.publicId };
    } catch (error) {
      if (upload.publicId) {
        await this.mediaAssetDeleteService
          .deleteByPublicId(upload.publicId)
          .catch(() => undefined);
      }
      this.logger.warn(`Media moderation failed`, error as Error);
      throw new BadRequestException('FAILED');
    }
  }
}
