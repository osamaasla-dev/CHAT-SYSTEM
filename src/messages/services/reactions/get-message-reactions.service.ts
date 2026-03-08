import { Injectable, Logger } from '@nestjs/common';
import { MessageReactionRepository } from '../../repositories/message-reaction.repository';
import type { GetMessageReactionsResult } from '../../types/get-message-reactions.types';
import { GetMessageReactionsPresentationService } from './get-message-reactions-presentation.service';
import { GetMessageReactionsValidationService } from './get-message-reactions-validation.service';

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 50;

@Injectable()
export class GetMessageReactionsService {
  private readonly logger = new Logger(GetMessageReactionsService.name);

  constructor(
    private readonly messageReactionRepository: MessageReactionRepository,
    private readonly getMessageReactionsValidationService: GetMessageReactionsValidationService,
    private readonly getMessageReactionsPresentationService: GetMessageReactionsPresentationService,
  ) {}

  async execute(params: {
    messageId: string;
    userId: string;
    limit?: number;
    cursor?: string;
    emoji?: string;
  }): Promise<GetMessageReactionsResult> {
    const requestedLimit = params.limit ?? DEFAULT_LIMIT;
    const limit = Math.min(Math.max(requestedLimit, 1), MAX_LIMIT);
    const cursor = this.normalizeCursor(params.cursor);

    const validation =
      await this.getMessageReactionsValidationService.validateAndLoad(params);

    this.logger.log(
      `Fetching reactions for message ${params.messageId} user=${params.userId} limit=${limit} cursor=${
        cursor ?? 'null'
      } emoji=${validation.filterEmoji ?? 'all'}`,
    );

    const [countRows, myReactionRow, rows] = await Promise.all([
      this.messageReactionRepository.findEmojiCountsByMessageId(
        params.messageId,
      ),
      this.messageReactionRepository.findByMessageAndUserWithUser(
        params.messageId,
        params.userId,
      ),
      this.messageReactionRepository.findByMessageIdPaginatedWithUsers({
        messageId: params.messageId,
        limit,
        cursor: cursor ?? undefined,
        emoji: validation.filterEmoji ?? undefined,
        excludeUserId: params.userId,
      }),
    ]);

    const nextCursor = rows.length > limit ? rows.pop()!.id : null;
    const items =
      await this.getMessageReactionsPresentationService.toReactionListItems({
        rows,
        viewerId: params.userId,
      });

    const myReactionMatchesFilter =
      Boolean(myReactionRow) &&
      (validation.filterEmoji === null ||
        myReactionRow!.emoji === validation.filterEmoji);

    const myReaction =
      myReactionRow && myReactionMatchesFilter
        ? await this.getMessageReactionsPresentationService.toReactionListItem({
            row: myReactionRow,
            viewerId: params.userId,
          })
        : null;

    const totalCount = countRows.reduce((sum, item) => sum + item.count, 0);

    return {
      messageId: validation.message.id,
      chatId: validation.message.chatId,
      filterEmoji: validation.filterEmoji,
      myReaction,
      tabs: {
        totalCount,
        items:
          this.getMessageReactionsPresentationService.toTabItems(countRows),
      },
      items,
      meta: {
        limit,
        nextCursor,
      },
    };
  }

  private normalizeCursor(rawCursor?: string): string | null {
    if (typeof rawCursor !== 'string') {
      return null;
    }

    const normalized = rawCursor.trim();
    return normalized.length > 0 ? normalized : null;
  }
}
