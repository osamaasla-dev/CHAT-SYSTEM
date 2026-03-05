import { Injectable } from '@nestjs/common';
import { Prisma, ChatType } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import type { PrivateChatWithOtherParticipant } from '../types/chat.types';

// Private chat with the other participant's basic public profile

@Injectable()
export class ChatRepository {
  constructor(private readonly prisma: PrismaService) {}

  private getClient(tx?: Prisma.TransactionClient) {
    return tx ?? this.prisma;
  }

  withTransaction<T>(
    operation: (tx: Prisma.TransactionClient) => Promise<T>,
  ): Promise<T> {
    return this.prisma.$transaction((tx) => operation(tx));
  }

  createPrivateChat(
    privateKey: string,
    currentUserId: string,
    otherUserId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<PrivateChatWithOtherParticipant> {
    return this.getClient(tx).chat.create({
      data: {
        privateKey,
        type: ChatType.PRIVATE,
        participants: {
          createMany: {
            data: [{ userId: currentUserId }, { userId: otherUserId }],
          },
        },
      },
      include: {
        participants: {
          where: {
            userId: {
              not: currentUserId,
            },
          },
          include: {
            user: {
              select: {
                id: true,
                name: true,
                username: true,
                avatarMedia: {
                  select: {
                    publicId: true,
                  },
                },
                status: true,
                blocksReceived: {
                  where: {
                    blockerId: currentUserId,
                  },
                  select: {
                    id: true,
                  },
                },
                blocksInitiated: {
                  where: {
                    blockedId: currentUserId,
                  },
                  select: {
                    id: true,
                  },
                },
              },
            },
          },
        },
      },
    });
  }

  findPrivateChatByKey(
    privateKey: string,
    currentUserId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<PrivateChatWithOtherParticipant | null> {
    return this.getClient(tx).chat.findFirst({
      where: {
        privateKey,
        type: ChatType.PRIVATE,
        participants: {
          some: {
            userId: currentUserId,
          },
        },
      },
      include: {
        participants: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                username: true,
                avatarMedia: {
                  select: {
                    publicId: true,
                  },
                },
                status: true,
                blocksReceived: {
                  where: {
                    blockerId: currentUserId,
                  },
                  select: {
                    id: true,
                  },
                },
                blocksInitiated: {
                  where: {
                    blockedId: currentUserId,
                  },
                  select: {
                    id: true,
                  },
                },
              },
            },
          },
        },
      },
    });
  }

  findByIdWithParticipants(
    chatId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<Prisma.ChatGetPayload<{
    include: {
      participants: true;
    };
  }> | null> {
    return this.getClient(tx).chat.findUnique({
      where: { id: chatId },
      include: {
        participants: {
          where: {
            deletedAt: null,
          },
        },
      },
    });
  }

  findByIdWithParticipantsForUser(
    chatId: string,
    userId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<Prisma.ChatGetPayload<{
    include: {
      participants: true;
    };
  }> | null> {
    return this.getClient(tx).chat.findFirst({
      where: {
        id: chatId,
        participants: {
          some: {
            userId,
            deletedAt: null,
          },
        },
      },
      include: {
        participants: {
          where: {
            deletedAt: null,
          },
        },
      },
    });
  }

  updateLastMessageAt(
    chatId: string,
    lastMessageAt: Date,
    tx?: Prisma.TransactionClient,
  ): Promise<void> {
    return this.getClient(tx)
      .chat.update({
        where: { id: chatId },
        data: { lastMessageAt },
        select: { id: true },
      })
      .then(() => undefined);
  }
}
