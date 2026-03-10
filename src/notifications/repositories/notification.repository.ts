import { Injectable } from '@nestjs/common';
import { NotificationType, Prisma } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';

export type NotificationListRow = Prisma.NotificationGetPayload<{
  select: {
    id: true;
    userId: true;
    type: true;
    title: true;
    body: true;
    actorId: true;
    chatId: true;
    messageId: true;
    data: true;
    readAt: true;
    createdAt: true;
  };
}>;

export type NotificationUnreadCountRow = {
  userId: string;
  unreadCount: number;
};

@Injectable()
export class NotificationRepository {
  constructor(private readonly prisma: PrismaService) {}

  private getClient(tx?: Prisma.TransactionClient) {
    return tx ?? this.prisma;
  }

  withTransaction<T>(
    operation: (tx: Prisma.TransactionClient) => Promise<T>,
  ): Promise<T> {
    return this.prisma.$transaction((tx) => operation(tx));
  }

  createMany(
    data: Prisma.NotificationCreateManyInput[],
    tx?: Prisma.TransactionClient,
  ): Promise<Prisma.BatchPayload> {
    if (data.length === 0) {
      return Promise.resolve({ count: 0 });
    }

    return this.getClient(tx).notification.createMany({ data });
  }

  findUnreadMessageNotificationsByMessageAndUsers(
    messageId: string,
    userIds: string[],
    tx?: Prisma.TransactionClient,
  ): Promise<NotificationListRow[]> {
    if (userIds.length === 0) {
      return Promise.resolve([]);
    }

    return this.getClient(tx).notification.findMany({
      where: {
        messageId,
        userId: {
          in: userIds,
        },
        type: NotificationType.MESSAGE,
        readAt: null,
      },
      select: {
        id: true,
        userId: true,
        type: true,
        title: true,
        body: true,
        actorId: true,
        chatId: true,
        messageId: true,
        data: true,
        readAt: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  markUnreadMessageNotificationsReadForChat(
    userId: string,
    chatId: string,
    readAt: Date,
    tx?: Prisma.TransactionClient,
  ): Promise<Prisma.BatchPayload> {
    return this.getClient(tx).notification.updateMany({
      where: {
        userId,
        chatId,
        type: NotificationType.MESSAGE,
        readAt: null,
      },
      data: {
        readAt,
      },
    });
  }

  countUnreadByUser(
    userId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<number> {
    return this.getClient(tx).notification.count({
      where: {
        userId,
        readAt: null,
      },
    });
  }

  countUnreadByUsers(
    userIds: string[],
    tx?: Prisma.TransactionClient,
  ): Promise<NotificationUnreadCountRow[]> {
    if (userIds.length === 0) {
      return Promise.resolve([]);
    }

    return this.getClient(tx)
      .notification.groupBy({
        by: ['userId'],
        where: {
          userId: {
            in: userIds,
          },
          readAt: null,
        },
        _count: {
          _all: true,
        },
      })
      .then((rows) =>
        rows.map((row) => ({
          userId: row.userId,
          unreadCount: row._count._all,
        })),
      );
  }
}
