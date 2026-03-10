import { Injectable } from '@nestjs/common';
import { Prisma, NotificationSettings } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class NotificationsSettingsRepository {
  constructor(private readonly prisma: PrismaService) {}

  private getClient(tx?: Prisma.TransactionClient) {
    return tx ?? this.prisma;
  }

  withTransaction<T>(
    operation: (tx: Prisma.TransactionClient) => Promise<T>,
  ): Promise<T> {
    return this.prisma.$transaction((tx) => operation(tx));
  }

  update(
    where: Prisma.NotificationSettingsWhereUniqueInput,
    data: Prisma.NotificationSettingsUpdateInput,
    tx?: Prisma.TransactionClient,
  ): Promise<NotificationSettings> {
    return this.getClient(tx).notificationSettings.update({ where, data });
  }

  create(
    data: Prisma.NotificationSettingsUncheckedCreateInput,
    tx?: Prisma.TransactionClient,
  ): Promise<NotificationSettings> {
    return this.getClient(tx).notificationSettings.create({ data });
  }

  findByUserId(
    userId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<NotificationSettings | null> {
    return this.getClient(tx).notificationSettings.findUnique({
      where: { userId },
    });
  }

  findByUserIds(
    userIds: string[],
    tx?: Prisma.TransactionClient,
  ): Promise<Pick<NotificationSettings, 'userId' | 'messageNotifications'>[]> {
    if (userIds.length === 0) {
      return Promise.resolve([]);
    }

    return this.getClient(tx).notificationSettings.findMany({
      where: {
        userId: {
          in: userIds,
        },
      },
      select: {
        userId: true,
        messageNotifications: true,
      },
    });
  }
}
