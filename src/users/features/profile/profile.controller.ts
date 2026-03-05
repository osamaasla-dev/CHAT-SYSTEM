import {
  Body,
  Controller,
  Delete,
  Get,
  Patch,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { JwtSessionGuard } from 'src/auth/guards/jwt-session.guard';
import { GetMyProfileService } from './services/get-my-profile.service';
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';
import type { CurrentUserType } from 'src/auth/types/auth.types';
import { ChangeProfileNameService } from './services/change-profile-name.service';
import { ChangeNameDto } from './dto/change-name.dto';
import { ChangeProfileAvatarService } from './services/change-profile-avatar.service';
import { DeleteProfileAvatarService } from './services/delete-profile-avatar.service';
import type { ChangeAvatarResult } from './types/my-profile.types';
import { ChangeAvatarDto } from './dto/change-avatar.dto';

@Controller('profile')
@UseGuards(JwtAuthGuard, JwtSessionGuard)
export class ProfileController {
  constructor(
    private readonly getMyProfileService: GetMyProfileService,
    private readonly changeProfileNameService: ChangeProfileNameService,
    private readonly changeProfileAvatarService: ChangeProfileAvatarService,
    private readonly deleteProfileAvatarService: DeleteProfileAvatarService,
  ) {}

  @Get('me')
  async getMe(@CurrentUser() user: CurrentUserType) {
    return this.getMyProfileService.getByUserId(user.id);
  }

  @Patch('name/change')
  async changeName(
    @CurrentUser() user: CurrentUserType,
    @Body() body: ChangeNameDto,
  ): Promise<void> {
    await this.changeProfileNameService.execute(user.id, body.name);
  }

  @Patch('avatar/change')
  async changeAvatar(
    @CurrentUser() user: CurrentUserType,
    @Body() body: ChangeAvatarDto,
  ): Promise<ChangeAvatarResult> {
    return this.changeProfileAvatarService.execute({
      userId: user.id,
      avatarMediaId: body.avatarMediaId,
    });
  }

  @Delete('avatar/delete')
  async deleteAvatar(@CurrentUser() user: CurrentUserType): Promise<void> {
    await this.deleteProfileAvatarService.execute(user.id);
  }
}
