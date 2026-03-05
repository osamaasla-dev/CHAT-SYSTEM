import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { UserStateService } from './services/user-state.service';
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { JwtSessionGuard } from 'src/auth/guards/jwt-session.guard';
import type { CurrentUserType } from 'src/auth/types/auth.types';

@Controller('presence')
export class PresenceController {
  constructor(private readonly userStateService: UserStateService) {}

  @Get(':userId')
  @UseGuards(JwtAuthGuard, JwtSessionGuard)
  async getUserPresence(
    @CurrentUser() user: CurrentUserType,
    @Param('userId') userId: string,
  ) {
    return await this.userStateService.getUserState(user.id, userId);
  }
}
