import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { MediaContext, Prisma } from '@prisma/client';
import { MediaRepository } from '../repositories/media.repository';
import { MediaDeleteService } from './media-delete.service';
import type {
  UseMediaForAvatarParams,
  UseMediaForAvatarResult,
} from '../types/media.types';

@Injectable()
export class AvatarMediaService {
  private readonly logger = new Logger(AvatarMediaService.name);

  constructor(
    private readonly mediaRepository: MediaRepository,
    private readonly mediaDeleteService: MediaDeleteService,
  ) {}

  async useMediaForAvatar(
    params: UseMediaForAvatarParams & { tx?: Prisma.TransactionClient },
  ): Promise<UseMediaForAvatarResult> {
    const userId = params.userId.trim();
    const newMediaId = params.newMediaId.trim();
    const previousAvatarMediaId = params.previousAvatarMediaId?.trim();
    const { tx } = params;

    if (!userId || !newMediaId) {
      throw new BadRequestException('INVALID_AVATAR_UPDATE');
    }

    const newMedia = await this.mediaRepository.findById(newMediaId, tx);

    if (!newMedia) {
      this.logger.warn(
        `Avatar media not found: mediaId=${newMediaId} userId=${userId}`,
      );
      throw new BadRequestException('AVATAR_MEDIA_NOT_FOUND');
    }

    if (newMedia.ownerId !== userId) {
      this.logger.warn(
        `Avatar media does not belong to user: mediaId=${newMediaId} ownerId=${newMedia.ownerId} userId=${userId}`,
      );
      throw new BadRequestException('AVATAR_MEDIA_FORBIDDEN');
    }

    if (newMedia.context !== MediaContext.TEMP) {
      this.logger.warn(
        `Avatar media has invalid context: mediaId=${newMediaId} context=${newMedia.context}`,
      );
      throw new BadRequestException('AVATAR_MEDIA_INVALID_CONTEXT');
    }

    if (newMedia.deletedAt) {
      this.logger.warn(
        `Avatar media is already deleted: mediaId=${newMediaId} userId=${userId}`,
      );
      throw new BadRequestException('AVATAR_MEDIA_NOT_FOUND');
    }

    // Mark the new media as used for avatar.
    await this.mediaRepository.update(
      { id: newMedia.id },
      {
        context: MediaContext.AVATAR,
        deletedAt: null,
      },
      tx,
    );

    if (previousAvatarMediaId && previousAvatarMediaId !== newMedia.id) {
      await this.mediaDeleteService
        .execute({ mediaId: previousAvatarMediaId, tx })
        .catch(() => undefined);

      this.logger.log(
        `Previous avatar media deleted: mediaId=${previousAvatarMediaId} userId=${userId}`,
      );
    }
    return {
      mediaId: newMedia.id,
      publicId: newMedia.publicId,
    };
  }
}
