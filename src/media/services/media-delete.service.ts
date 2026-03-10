import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { DeleteImageResult } from '../types/media.types';
import { MediaRepository } from '../repositories/media.repository';
import { MediaAssetDeleteService } from './media-asset-delete.service';

@Injectable()
export class MediaDeleteService {
  private readonly logger = new Logger(MediaDeleteService.name);

  constructor(
    private readonly mediaRepository: MediaRepository,
    private readonly mediaAssetDeleteService: MediaAssetDeleteService,
  ) {}

  /**
   * Deletes media by mediaId: performs a soft delete in the DB and
   * removes the underlying Cloudinary asset (if present).
   * Can participate in an existing Prisma transaction via the optional tx.
   */
  async execute(params: {
    mediaId: string;
    tx?: Prisma.TransactionClient;
  }): Promise<DeleteImageResult> {
    const mediaId = params.mediaId.trim();
    const { tx } = params;

    if (!mediaId) {
      throw new NotFoundException('MEDIA_NOT_FOUND');
    }

    this.logger.log(`Deleting media ${mediaId} started`);

    const media = await this.mediaRepository.findById(mediaId, tx);

    if (!media) {
      this.logger.warn(`Media not found: mediaId=${mediaId}`);
      throw new NotFoundException('MEDIA_NOT_FOUND');
    }

    const publicId = media.publicId;

    // Soft delete in DB (within transaction if provided).
    await this.mediaRepository.update(
      { id: media.id },
      { deletedAt: new Date() },
      tx,
    );

    // If there is no Cloudinary asset, we are done.
    if (!publicId) {
      return { publicId: '', result: 'not_found' };
    }

    this.logger.log(`Deleting image ${publicId} from Cloudinary started`);

    return this.mediaAssetDeleteService.deleteByPublicId(publicId);
  }
}
