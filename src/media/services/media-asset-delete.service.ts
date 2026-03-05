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
    this.logger.log(`Deleting image ${publicId} started`);
    try {
      const response: UploadApiResponse | UploadApiErrorResponse =
        ensureDestroyResponse(
          await cloudinary.uploader.destroy(publicId, {
            resource_type: 'image',
            type: 'authenticated',
          }),
        );
      const status = getDestroyResultStatus(response);
      this.logger.log(
        `Deleting image ${publicId} finished with status=${status}`,
      );
      return {
        publicId,
        result: status,
      };
    } catch (error) {
      const reason = toError(error, 'Cloudinary delete failed');
      this.logger.error('Cloudinary delete failed', reason);
      throw reason;
    }
  }
}
