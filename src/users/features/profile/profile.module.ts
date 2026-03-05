import { forwardRef, Module } from '@nestjs/common';
import { ProfileController } from './profile.controller';
import { GetMyProfileService } from './services/get-my-profile.service';
import { UsersModule } from 'src/users/users.module';
import { ChangeProfileNameService } from './services/change-profile-name.service';
import { MediaModule } from 'src/media/media.module';
import { ChangeProfileAvatarService } from './services/change-profile-avatar.service';
import { DeleteProfileAvatarService } from './services/delete-profile-avatar.service';
import { CommonModule } from 'src/common/common.module';
import { SessionsModule } from 'src/sessions/sessions.module';
import { CanViewAvatarViaUsersRepoService } from './services/can-view-avatar-via-users-repo.service';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
  imports: [
    PrismaModule,
    SessionsModule,
    CommonModule,
    forwardRef(() => UsersModule),
    MediaModule,
  ],
  controllers: [ProfileController],
  providers: [
    GetMyProfileService,
    ChangeProfileNameService,
    ChangeProfileAvatarService,
    DeleteProfileAvatarService,
    CanViewAvatarViaUsersRepoService,
  ],
  exports: [CanViewAvatarViaUsersRepoService],
})
export class ProfileModule {}
