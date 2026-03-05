import { Module } from '@nestjs/common';
import { RedisModule } from 'src/redis/redis.module';
import { SessionPresenceService } from './services/session-presence.service';
import { UserPresenceService } from './services/user-presence.service';
import { UserStateService } from './services/user-state.service';
import { PresenceController } from './presence.controller';
import { SessionsModule } from 'src/sessions/sessions.module';
import { BlocksModule } from 'src/blocks/blocks.module';
import { PrivacyModule } from 'src/settings/features/privacy/privacy.module';

@Module({
  imports: [RedisModule, SessionsModule, BlocksModule, PrivacyModule],
  controllers: [PresenceController],
  providers: [SessionPresenceService, UserPresenceService, UserStateService],
  exports: [SessionPresenceService, UserPresenceService, UserStateService],
})
export class PresenceModule {}
