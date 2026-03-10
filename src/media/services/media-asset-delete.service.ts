import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  v2 as cloudinary,
  UploadApiErrorResponse,
  UploadApiResponse,
} from 'cloudinary';
import { DeleteImageResult } from '../types/media.types';
import {
  ensureDestroyResponse,
  getDestroyResultStatus,
  initializeCloudinary,
  toError,
} from '../utils/cloudinary.helpers';

@Injectable()
export class MediaAssetDeleteService {
  private readonly logger = new Logger(MediaAssetDeleteService.name);

  constructor(private readonly configService: ConfigService) {
    initializeCloudinary(this.configService);
  }

  async deleteByPublicId(publicId: string): Promise<DeleteImageResult> {
    const normalizedPublicId = publicId.trim();
    if (!normalizedPublicId) {
      return {
        publicId: '',
        result: 'not_found',
      };
    }

    this.logger.log(`Deleting image ${normalizedPublicId} started`);
    try {
      const response: UploadApiResponse | UploadApiErrorResponse =
        ensureDestroyResponse(
          await cloudinary.uploader.destroy(normalizedPublicId, {
            resource_type: 'image',
            type: 'authenticated',
          }),
        );
      const status = getDestroyResultStatus(response);
      this.logger.log(
        `Deleting image ${normalizedPublicId} finished with status=${status}`,
      );
      return {
        publicId: normalizedPublicId,
        result: status,
      };
    } catch (error) {
      const reason = toError(error, 'Cloudinary delete failed');
      this.logger.error(`Cloudinary delete failed: ${reason.message}`);
      throw reason;
    }
  }
}
