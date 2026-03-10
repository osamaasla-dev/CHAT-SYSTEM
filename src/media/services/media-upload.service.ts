import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary, UploadApiOptions } from 'cloudinary';
import { UploadImageParams, UploadImageResult } from '../types/media.types';
import { initializeCloudinary, toError } from '../utils/cloudinary.helpers';

@Injectable()
export class MediaUploadService {
  private readonly logger = new Logger(MediaUploadService.name);

  constructor(private readonly configService: ConfigService) {
    initializeCloudinary(this.configService);
  }

  async execute(params: UploadImageParams): Promise<UploadImageResult> {
    this.logger.log('Uploading image to Cloudinary started');

    if (!params.stream) {
      this.logger.warn('File is required');
      throw new BadRequestException('File is required');
    }

    const normalizedFolder = params.folder?.trim();

    const options: UploadApiOptions = {
      folder: normalizedFolder,
      resource_type: 'image',
      type: 'authenticated',
    };

    return new Promise<UploadImageResult>((resolve, reject) => {
      let settled = false;
      const uploadStream = cloudinary.uploader.upload_stream(
        options,
        (error, result) => {
          if (settled) {
            return;
          }

          if (error || !result) {
            settled = true;
            const reason = toError(error, 'Cloudinary upload failed');
            this.logger.error(`Cloudinary upload failed: ${reason.message}`);
            return reject(reason);
          }

          settled = true;
          resolve({
            publicId: result.public_id,
            url: result.secure_url ?? result.url ?? '',
          });
        },
      );

      params.stream?.on('error', (error: unknown) => {
        if (settled) {
          return;
        }

        settled = true;
        const reason = toError(error, 'Failed to stream file to Cloudinary');
        uploadStream.destroy(reason);
        reject(reason);
      });
      params.stream?.pipe(uploadStream);
    });
  }
}
