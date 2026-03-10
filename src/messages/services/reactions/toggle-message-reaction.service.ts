import { Injectable, Logger } from '@nestjs/common';
import type { ToggleMessageReactionResult } from '../../types/toggle-message-reaction.types';
import { MessageReactionPresentationService } from './message-reaction-presentation.service';
import { MessageRealtimeEventsService } from '../shared/message-realtime-events.service';
import { ToggleMessageReactionValidationService } from './toggle-message-reaction-validation.service';
import { ToggleMessageReactionWriteService } from './toggle-message-reaction-write.service';

@Injectable()
export class ToggleMessageReactionService {
  private readonly logger = new Logger(ToggleMessageReactionService.name);

  constructor(
    private readonly toggleMessageReactionValidationService: ToggleMessageReactionValidationService,
    private readonly toggleMessageReactionWriteService: ToggleMessageReactionWriteService,
    private readonly messageReactionPresentationService: MessageReactionPresentationService,
    private readonly messageRealtimeEventsService: MessageRealtimeEventsService,
  ) {}

  async execute(params: {
    messageId: string;
    userId: string;
    emoji: string;
  }): Promise<ToggleMessageReactionResult> {
    const { userId } = params;
    const validation =
      await this.toggleMessageReactionValidationService.validateAndLoad(params);
    const messageId = validation.message.id;

    const { action, reactions } =
      await this.toggleMessageReactionWriteService.execute({
        messageId,
        userId,
        emoji: validation.emoji,
      });

    const realtimeUpdates = validation.chat.participants.map((participant) => ({
      targetUserId: participant.userId,
      chatId: validation.message.chatId,
      messageId,
      reactions: this.messageReactionPresentationService.toSummary(
        reactions,
        participant.userId,
      ),
    }));

    this.messageRealtimeEventsService.emitMessageReactionUpdated(
      realtimeUpdates,
    );

    const viewerReactions = this.messageReactionPresentationService.toSummary(
      reactions,
      userId,
    );

    this.logger.log(
      `Message ${messageId} reaction ${action.toLowerCase()} by user ${userId} in chat ${validation.message.chatId}`,
    );

    return {
      messageId,
      chatId: validation.message.chatId,
      emoji: validation.emoji,
      action,
      reactions: viewerReactions,
      realtimeUpdates,
    };
  }
}
