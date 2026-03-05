import { Injectable } from '@nestjs/common';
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
  // مدة صلاحية الرابط بالثواني (هنا ساعة واحدة)
  private readonly ttlSeconds = 60 * 60;

  constructor(private readonly configService: ConfigService) {
    initializeCloudinary(this.configService);
  }

  generateUrl(params: GenerateMediaUrlParams): GenerateMediaUrlResult {
    const now = Math.floor(Date.now() / 1000);
    const expiresAtUnix = now + this.ttlSeconds;

    const url = cloudinary.url(params.publicId, {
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
