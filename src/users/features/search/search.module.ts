import { Module } from '@nestjs/common';
import { SearchController } from './search.controller';
import { SessionsModule } from 'src/sessions/sessions.module';
import { SearchUserByUsernameService } from './services/search-user-by-username.service';
import { UsersModule } from 'src/users/users.module';
import { forwardRef } from '@nestjs/common';
import { CommonModule } from 'src/common/common.module';
import { ProfileModule } from 'src/users/features/profile/profile.module';
import { MediaModule } from 'src/media/media.module';

@Module({
  imports: [
    forwardRef(() => UsersModule),
    SessionsModule,
    CommonModule,
    ProfileModule,
    MediaModule,
  ],
  controllers: [SearchController],
  providers: [SearchUserByUsernameService],
})
export class SearchModule {}
