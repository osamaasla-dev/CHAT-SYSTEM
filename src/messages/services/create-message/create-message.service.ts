import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import type { CurrentUserType } from 'src/auth/types/auth.types';
import { RateLimitService } from 'src/common/services/rate-limit.service';
import { NotificationRealtimeEventsService } from 'src/notifications/services/notification-realtime-events.service';
import { UsersService } from 'src/users/users.service';
import { MessageRepository } from '../../repositories/message.repository';
import { MESSAGE_RATE_LIMITS } from '../../constants/rate-limit.constants';
import type { CreateMessageResult } from '../../types/create-message.types';
import { CreateMessageWriteService } from './create-message-write.service';
import { MessageRealtimeEventsService } from '../shared/message-realtime-events.service';

const DEFAULT_NOTIFICATION_SENDER_NAME = 'Someone';

@Injectable()
export class CreateMessageService {
  private readonly logger = new Logger(CreateMessageService.name);

  constructor(
    private readonly rateLimitService: RateLimitService,
    private readonly messageRepository: MessageRepository,
    private readonly createMessageWriteService: CreateMessageWriteService,
    private readonly messageRealtimeEventsService: MessageRealtimeEventsService,
    private readonly notificationRealtimeEventsService: NotificationRealtimeEventsService,
    private readonly usersService: UsersService,
  ) {}

  async execute(params: {
    currentUser: CurrentUserType;
    chatId: string;
    content: string;
    clientMessageId?: string;
  }): Promise<CreateMessageResult> {
    const { currentUser } = params;
    const chatId = params.chatId.trim();
    const content = params.content.trim();
    const clientMessageId = params.clientMessageId?.trim() || undefined;

    if (!chatId) {
      throw new BadRequestException('INVALID_CHAT_ID');
    }

    if (!content) {
      throw new BadRequestException('EMPTY_MESSAGE_CONTENT');
    }

    const { keyPrefix, limit, windowSeconds } =
      MESSAGE_RATE_LIMITS.createMessage;

    await this.rateLimitService.enforceRateLimit({
      keyPrefix,
      identifier: currentUser.id,
      limit,
      windowSeconds,
      logContext: `messages:create senderId=${currentUser.id} chatId=${chatId}`,
    });

    this.logger.log(
      `Creating message in chat ${chatId} by user ${currentUser.id} started`,
    );

    const senderName =
      (await this.usersService.findById(currentUser.id))?.name?.trim() ||
      DEFAULT_NOTIFICATION_SENDER_NAME;

    const result = await this.messageRepository.withTransaction((tx) =>
      this.createMessageWriteService.executeInTransaction({
        chatId,
        senderId: currentUser.id,
        senderName,
        content,
        clientMessageId,
        tx,
      }),
    );

    this.logger.log(
      `Creating message in chat ${chatId} by user ${currentUser.id} success`,
    );

    if (result.realtimeTargets.length > 0) {
      this.messageRealtimeEventsService.emitMessageCreated(result);
    }
    if (result.notificationTargets.length > 0) {
      this.notificationRealtimeEventsService.emitCreated(
        result.notificationTargets,
      );
    }

    return result;
  }
}
