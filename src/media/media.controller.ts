import { Controller, Post, Req, UseGuards } from '@nestjs/common';
import type { FastifyRequest } from 'fastify';
import { ModeratedMediaUploadService } from './services/moderated-media-upload.service';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { JwtSessionGuard } from 'src/auth/guards/jwt-session.guard';
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';
import type { CurrentUserType } from 'src/auth/types/auth.types';

@Controller('media')
@UseGuards(JwtAuthGuard, JwtSessionGuard)
export class MediaController {
  constructor(
    private readonly moderatedMediaUploadService: ModeratedMediaUploadService,
  ) {}

  @Post('upload')
  async uploadImage(
    @Req() request: FastifyRequest,
    @CurrentUser() user: CurrentUserType,
  ) {
    const file = await request.file();
    return this.moderatedMediaUploadService.execute({
      stream: file?.file,
      folder: 'CHAT-SYSTEM',
      authorId: user?.id ?? 'anonymous',
    });
  }
}
