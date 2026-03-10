import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { JwtSessionGuard } from 'src/auth/guards/jwt-session.guard';
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';
import type { CurrentUserType } from 'src/auth/types/auth.types';
import { CreateMessageDto } from './dto/create-message.dto';
import { GetChatMessagesDto } from './dto/get-chat-messages.dto';
import { CreateMessageService } from './services/create-message/create-message.service';
import { DeleteMessageService } from './services/delete-message.service';
import { GetChatMessagesService } from './services/get-chat-messages/get-chat-messages.service';
import { MarkMessagesSeenService } from './services/mark-messages-seen/mark-messages-seen.service';
import { MessageRealtimeEventsService } from './services/shared/message-realtime-events.service';
import { UpdateMessageDto } from './dto/update-message.dto';
import { EditMessageService } from './services/edit-message.service';
import { ToggleMessageReactionDto } from './dto/toggle-message-reaction.dto';
import { ToggleMessageReactionService } from './services/reactions/toggle-message-reaction.service';
import { GetMessageReactionsDto } from './dto/get-message-reactions.dto';
import { GetMessageReactionsService } from './services/reactions/get-message-reactions.service';
import { MessageChatIdParamDto } from './dto/chat-id-param.dto';
import { MessageIdParamDto } from './dto/message-id-param.dto';

@Controller('messages')
@UseGuards(JwtAuthGuard, JwtSessionGuard)
export class MessagesController {
  constructor(
    private readonly createMessageService: CreateMessageService,
    private readonly deleteMessageService: DeleteMessageService,
    private readonly getChatMessagesService: GetChatMessagesService,
    private readonly markMessagesSeenService: MarkMessagesSeenService,
    private readonly messageRealtimeEventsService: MessageRealtimeEventsService,
    private readonly editMessageService: EditMessageService,
    private readonly toggleMessageReactionService: ToggleMessageReactionService,
    private readonly getMessageReactionsService: GetMessageReactionsService,
  ) {}

  @Post()
  async createMessage(
    @CurrentUser() user: CurrentUserType,
    @Body() dto: CreateMessageDto,
  ) {
    const result = await this.createMessageService.execute({
      currentUser: user,
      chatId: dto.chatId,
      content: dto.content,
      clientMessageId: dto.clientMessageId,
    });

    return {
      message: result.message,
    };
  }

  @Get(':chatId')
  async getChatMessages(
    @CurrentUser() user: CurrentUserType,
    @Param() params: MessageChatIdParamDto,
    @Query() query: GetChatMessagesDto,
  ) {
    return await this.getChatMessagesService.execute({
      chatId: params.chatId,
      userId: user.id,
      limit: query.limit,
      cursor: query.cursor,
    });
  }

  @Post(':chatId/seen')
  async markChatMessagesSeen(
    @CurrentUser() user: CurrentUserType,
    @Param() params: MessageChatIdParamDto,
  ) {
    const result = await this.markMessagesSeenService.execute({
      chatId: params.chatId,
      userId: user.id,
    });
    this.messageRealtimeEventsService.emitReceiptUpdates(
      result.realtimeUpdates,
    );

    return {
      updatedCount: result.updatedCount,
      messageIds: result.messageIds,
    };
  }

  @Delete(':messageId')
  async deleteMessage(
    @CurrentUser() user: CurrentUserType,
    @Param() params: MessageIdParamDto,
  ) {
    const result = await this.deleteMessageService.execute({
      messageId: params.messageId,
      userId: user.id,
    });

    return result;
  }

  @Patch(':messageId')
  async editMessage(
    @CurrentUser() user: CurrentUserType,
    @Param() params: MessageIdParamDto,
    @Body() dto: UpdateMessageDto,
  ) {
    const result = await this.editMessageService.execute({
      messageId: params.messageId,
      userId: user.id,
      content: dto.content,
    });

    return result;
  }

  @Post(':messageId/reactions')
  async toggleMessageReaction(
    @CurrentUser() user: CurrentUserType,
    @Param() params: MessageIdParamDto,
    @Body() dto: ToggleMessageReactionDto,
  ) {
    const result = await this.toggleMessageReactionService.execute({
      messageId: params.messageId,
      userId: user.id,
      emoji: dto.emoji,
    });

    return {
      messageId: result.messageId,
      chatId: result.chatId,
      emoji: result.emoji,
      action: result.action,
      reactions: result.reactions,
    };
  }

  @Get(':messageId/reactions')
  async getMessageReactions(
    @CurrentUser() user: CurrentUserType,
    @Param() params: MessageIdParamDto,
    @Query() query: GetMessageReactionsDto,
  ) {
    return await this.getMessageReactionsService.execute({
      messageId: params.messageId,
      userId: user.id,
      limit: query.limit,
      cursor: query.cursor,
      emoji: query.emoji,
    });
  }
}
