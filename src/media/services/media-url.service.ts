import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary } from 'cloudinary';
import { initializeCloudinary } from '../utils/cloudinary.helpers';

interface GenerateMediaUrlParams {
  publicId: string;
}

interface GenerateMediaUrlResult {
  url: string;
  expiresAt: Date;
}

@Injectable()
export class MediaUrlService {
  private readonly ttlSeconds: number;

  constructor(private readonly configService: ConfigService) {
    initializeCloudinary(this.configService);
    const configuredTtlSeconds = Number(
      this.configService.get<string>('MEDIA_URL_TTL_SECONDS') ?? 60 * 60,
    );
    this.ttlSeconds =
      Number.isFinite(configuredTtlSeconds) && configuredTtlSeconds > 0
        ? Math.floor(configuredTtlSeconds)
        : 60 * 60;
  }

  generateUrl(params: GenerateMediaUrlParams): GenerateMediaUrlResult {
    const publicId = params.publicId.trim();
    if (!publicId) {
      throw new BadRequestException('INVALID_PUBLIC_ID');
    }

    const now = Math.floor(Date.now() / 1000);
    const expiresAtUnix = now + this.ttlSeconds;

    const url = cloudinary.url(publicId, {
      type: 'authenticated',
      resource_type: 'image',
      sign_url: true,
      expires_at: expiresAtUnix,
    });

    return {
      url,
      expiresAt: new Date(expiresAtUnix * 1000),
    };
  }
}
