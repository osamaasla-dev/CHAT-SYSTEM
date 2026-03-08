import { Injectable } from '@nestjs/common';
import type { MessageReactionItem } from '../../types/message-realtime.types';

type MessageReactionShape = {
  emoji: string;
  userId: string;
};

@Injectable()
export class MessageReactionPresentationService {
  toSummary(
    reactions: MessageReactionShape[],
    viewerId: string,
  ): MessageReactionItem[] {
    const countsByEmoji = new Map<
      string,
      {
        count: number;
        reactedByMe: boolean;
      }
    >();

    for (const reaction of reactions) {
      const existing = countsByEmoji.get(reaction.emoji);

      if (!existing) {
        countsByEmoji.set(reaction.emoji, {
          count: 1,
          reactedByMe: reaction.userId === viewerId,
        });
        continue;
      }

      existing.count += 1;
      if (!existing.reactedByMe && reaction.userId === viewerId) {
        existing.reactedByMe = true;
      }
    }

    return Array.from(countsByEmoji.entries()).map(([emoji, stats]) => ({
      emoji,
      count: stats.count,
      reactedByMe: stats.reactedByMe,
    }));
  }
}
