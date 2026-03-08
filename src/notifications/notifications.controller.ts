import { Controller, Get, UseGuards } from '@nestjs/common';
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { JwtSessionGuard } from 'src/auth/guards/jwt-session.guard';
import type { CurrentUserType } from 'src/auth/types/auth.types';
import { GetNotificationsUnreadCountService } from './services/get-notifications-unread-count.service';

@Controller('notifications')
@UseGuards(JwtAuthGuard, JwtSessionGuard)
export class NotificationsController {
  constructor(
    private readonly getNotificationsUnreadCountService: GetNotificationsUnreadCountService,
  ) {}

  @Get('unread-count')
  async getUnreadCount(@CurrentUser() user: CurrentUserType) {
    return this.getNotificationsUnreadCountService.execute(user.id);
  }
}
