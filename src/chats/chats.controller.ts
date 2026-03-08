import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { JwtSessionGuard } from 'src/auth/guards/jwt-session.guard';
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';
import type { CurrentUserType } from 'src/auth/types/auth.types';
import { GetPrivateChatService } from './services/get-private-chat/get-private-chat.service';
import { ClearChatService } from './services/clear-chat.service';
import { DeleteChatService } from './services/delete-chat.service';
import { UpdateChatNotificationsService } from './services/update-chat-notifications.service';
import { UpdateMuteChatNotificationsDto } from './dto/update-chat-notifications.dto';
import { GetChatsDto } from './dto/get-chats.dto';
import { GetChatsService } from './services/get-chats/get-chats.service';

@Controller('chats')
@UseGuards(JwtAuthGuard, JwtSessionGuard)
export class ChatsController {
  constructor(
    private readonly getChatsService: GetChatsService,
    private readonly getPrivateChatService: GetPrivateChatService,
    private readonly clearChatService: ClearChatService,
    private readonly deleteChatService: DeleteChatService,
    private readonly updateChatNotificationsService: UpdateChatNotificationsService,
  ) {}

  @Get()
  async getChats(
    @CurrentUser() user: CurrentUserType,
    @Query() query: GetChatsDto,
  ) {
    return await this.getChatsService.execute({
      userId: user.id,
      limit: query.limit,
      cursor: query.cursor,
      search: query.search,
      filter: query.filter,
    });
  }

  @Get('private/:otherUserId')
  async openOrGetPrivateChat(
    @CurrentUser() user: CurrentUserType,
    @Param('otherUserId') otherUserId: string,
  ) {
    return await this.getPrivateChatService.ensurePrivateChat(
      user.id,
      otherUserId,
    );
  }

  @Patch(':chatId/clear')
  async clearChat(
    @CurrentUser() user: CurrentUserType,
    @Param('chatId') chatId: string,
  ) {
    return await this.clearChatService.execute(user.id, chatId);
  }

  @Delete(':chatId')
  async deleteChat(
    @CurrentUser() user: CurrentUserType,
    @Param('chatId') chatId: string,
  ) {
    return await this.deleteChatService.execute(user.id, chatId);
  }

  @Patch(':chatId/notifications')
  async updateChatNotificationsMute(
    @CurrentUser() user: CurrentUserType,
    @Param('chatId') chatId: string,
    @Body() dto: UpdateMuteChatNotificationsDto,
  ) {
    return await this.updateChatNotificationsService.execute(
      user.id,
      chatId,
      dto.mute,
      dto.muteUntil ?? null,
      dto.muteForever ?? false,
    );
  }
}
