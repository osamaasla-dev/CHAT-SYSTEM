import { Module } from '@nestjs/common';
import { CommonModule } from 'src/common/common.module';
import { PrismaModule } from 'src/prisma/prisma.module';
import { SessionsModule } from 'src/sessions/sessions.module';
import { NotificationsSettingsModule } from 'src/settings/features/notifications/notifications-settings.module';
import { NotificationsController } from './notifications.controller';
import { NotificationRepository } from './repositories/notification.repository';
import { CreateMessageNotificationsService } from './services/create-message-notifications.service';
import { GetNotificationsUnreadCountService } from './services/get-notifications-unread-count.service';
import { NotificationPresentationService } from './services/notification-presentation.service';
import { NotificationReadSyncService } from './services/notification-read-sync.service';
import { NotificationRealtimeEventsService } from './services/notification-realtime-events.service';

@Module({
  imports: [
    PrismaModule,
    CommonModule,
    SessionsModule,
    NotificationsSettingsModule,
  ],
  controllers: [NotificationsController],
  providers: [
    NotificationRepository,
    NotificationPresentationService,
    NotificationRealtimeEventsService,
    NotificationReadSyncService,
    GetNotificationsUnreadCountService,
    CreateMessageNotificationsService,
  ],
  exports: [
    NotificationRealtimeEventsService,
    NotificationReadSyncService,
    CreateMessageNotificationsService,
  ],
})
export class NotificationsModule {}
