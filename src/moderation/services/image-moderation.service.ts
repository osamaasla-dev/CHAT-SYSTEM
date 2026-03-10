import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { ModerationClientService } from './moderation-client.service';
import {
  ImageModerationParams,
  ModerationResult,
} from '../types/moderation.types';

@Injectable()
export class ImageModerationService {
  private readonly logger = new Logger(ImageModerationService.name);

  constructor(private readonly moderationClient: ModerationClientService) {}

  async moderate(params: ImageModerationParams): Promise<ModerationResult> {
    const normalizedUrl = params.url.trim();
    const normalizedContentId = params.contentId.trim();
    const normalizedAuthorId = params.authorId.trim();

    if (!normalizedUrl || !normalizedContentId || !normalizedAuthorId) {
      throw new BadRequestException('INVALID_MODERATION_IMAGE_PAYLOAD');
    }

    try {
      this.logger.log(
        `Moderating image started contentId=${normalizedContentId}`,
      );
      const client = this.moderationClient.getClient();
      const result = await client.content.submit({
        content: {
          type: 'image',
          url: normalizedUrl,
        },
        contentId: normalizedContentId,
        authorId: normalizedAuthorId,
        metadata: params.metadata,
      });

      return {
        flagged: result.evaluation.flagged,
        action: result.recommendation.action,
        evaluation: result.evaluation,
        recommendation: result.recommendation,
        raw: result,
      };
    } catch (error) {
      this.logger.error('Failed to moderate image content', error as Error);
      throw error;
    }
  }
}
