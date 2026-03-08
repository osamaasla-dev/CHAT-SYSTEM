import { Injectable } from '@nestjs/common';
import { Prisma, ChatType } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import type {
  PrivateChatListRow,
  PrivateChatWithOtherParticipant,
} from '../types/chat.types';

// Private chat with the other participant's basic public profile

export interface ChatListCursorAnchor {
  id: string;
  createdAt: Date;
  lastMessageAt: Date | null;
}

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

  findPrivateChatsForUserPaginated(
    params: {
      userId: string;
      limit: number;
      cursorAnchor?: ChatListCursorAnchor;
      search?: string;
      unreadOnly?: boolean;
    },
    tx?: Prisma.TransactionClient,
  ): Promise<PrivateChatListRow[]> {
    const { userId, limit, cursorAnchor, search, unreadOnly } = params;
    const normalizedSearch = search?.trim();

    const andFilters: Prisma.ChatWhereInput[] = [
      {
        participants: {
          some: {
            userId,
            deletedAt: null,
            ...(unreadOnly
              ? {
                  unreadCount: {
                    gt: 0,
                  },
                }
              : {}),
          },
        },
      },
      {
        participants: {
          some: {
            userId: {
              not: userId,
            },
            ...(normalizedSearch
              ? {
                  user: {
                    OR: [
                      {
                        name: {
                          contains: normalizedSearch,
                        },
                      },
                      {
                        username: {
                          contains: normalizedSearch,
                        },
                      },
                    ],
                  },
                }
              : {}),
          },
        },
      },
    ];

    if (cursorAnchor) {
      andFilters.push(this.buildChatListCursorFilter(cursorAnchor));
    }

    const where: Prisma.ChatWhereInput = {
      type: ChatType.PRIVATE,
      AND: andFilters,
    };

    return this.getClient(tx).chat.findMany({
      where,
      orderBy: [
        { lastMessageAt: 'desc' },
        { createdAt: 'desc' },
        { id: 'desc' },
      ],
      take: limit + 1,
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
                settings: {
                  select: {
                    avatarVisibility: true,
                  },
                },
                contactsOwned: {
                  where: {
                    contactId: userId,
                  },
                  select: {
                    id: true,
                  },
                },
                status: true,
                blocksReceived: {
                  where: {
                    blockerId: userId,
                  },
                  select: {
                    id: true,
                  },
                },
                blocksInitiated: {
                  where: {
                    blockedId: userId,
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

  findPrivateChatListCursorAnchorForUser(
    params: {
      chatId: string;
      userId: string;
    },
    tx?: Prisma.TransactionClient,
  ): Promise<ChatListCursorAnchor | null> {
    const { chatId, userId } = params;

    return this.getClient(tx).chat.findFirst({
      where: {
        id: chatId,
        type: ChatType.PRIVATE,
        participants: {
          some: {
            userId,
            deletedAt: null,
          },
        },
      },
      select: {
        id: true,
        createdAt: true,
        lastMessageAt: true,
      },
    });
  }

  private buildChatListCursorFilter(
    anchor: ChatListCursorAnchor,
  ): Prisma.ChatWhereInput {
    const createdAtFilter: Prisma.DateTimeFilter = {
      lt: anchor.createdAt,
    };
    const idFilter: Prisma.StringFilter = {
      lt: anchor.id,
    };

    if (anchor.lastMessageAt === null) {
      return {
        OR: [
          {
            lastMessageAt: null,
            createdAt: createdAtFilter,
          },
          {
            lastMessageAt: null,
            createdAt: anchor.createdAt,
            id: idFilter,
          },
        ],
      };
    }

    return {
      OR: [
        {
          lastMessageAt: {
            lt: anchor.lastMessageAt,
          },
        },
        {
          lastMessageAt: anchor.lastMessageAt,
          createdAt: createdAtFilter,
        },
        {
          lastMessageAt: anchor.lastMessageAt,
          createdAt: anchor.createdAt,
          id: idFilter,
        },
        {
          lastMessageAt: null,
        },
      ],
    };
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

  findByIdWithAllParticipantsForUser(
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
        participants: true,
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
