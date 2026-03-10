import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ModerationModule } from 'src/moderation/moderation.module';
import { MediaController } from './media.controller';
import { MediaUploadService } from './services/media-upload.service';
import { MediaDeleteService } from './services/media-delete.service';
import { MediaUrlService } from './services/media-url.service';
import { ModeratedMediaUploadService } from './services/moderated-media-upload.service';
import { SessionsModule } from 'src/sessions/sessions.module';
import { MediaRepository } from './repositories/media.repository';
import { AvatarMediaService } from './services/avatar-media.service';
import { MediaAssetDeleteService } from './services/media-asset-delete.service';
import { PrismaModule } from 'src/prisma/prisma.module';
import { CommonModule } from 'src/common/common.module';

@Module({
  imports: [
    PrismaModule,
    ConfigModule,
    CommonModule,
    ModerationModule,
    SessionsModule,
  ],
  providers: [
    MediaUploadService,
    MediaDeleteService,
    MediaUrlService,
    ModeratedMediaUploadService,
    MediaRepository,
    AvatarMediaService,
    MediaAssetDeleteService,
  ],
  controllers: [MediaController],
  exports: [
    MediaUploadService,
    MediaDeleteService,
    MediaUrlService,
    ModeratedMediaUploadService,
    MediaRepository,
    AvatarMediaService,
  ],
})
export class MediaModule {}
