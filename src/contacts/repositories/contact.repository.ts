import { Injectable } from '@nestjs/common';
import { Contact, Prisma } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';

// Contact with the target user's basic public profile and block info
export type ContactWithUser = Prisma.ContactGetPayload<{
  include: {
    contact: {
      select: {
        id: true;
        name: true;
        username: true;
        avatarMedia: {
          select: {
            publicId: true;
          };
        };
        status: true;
        settings: {
          select: {
            avatarVisibility: true;
          };
        };
        contactsOwned: {
          select: {
            id: true;
          };
        };
        blocksReceived: {
          select: {
            blockerId: true;
            createdAt: true;
          };
        };
      };
    };
  };
}>;

@Injectable()
export class ContactRepository {
  constructor(private readonly prisma: PrismaService) {}

  private getClient(tx?: Prisma.TransactionClient) {
    return tx ?? this.prisma;
  }

  withTransaction<T>(
    operation: (tx: Prisma.TransactionClient) => Promise<T>,
  ): Promise<T> {
    return this.prisma.$transaction((tx) => operation(tx));
  }

  create(
    data: Prisma.ContactUncheckedCreateInput,
    tx?: Prisma.TransactionClient,
  ): Promise<Contact> {
    return this.getClient(tx).contact.create({ data });
  }

  delete(
    where: Prisma.ContactWhereUniqueInput,
    tx?: Prisma.TransactionClient,
  ): Promise<Contact> {
    return this.getClient(tx).contact.delete({ where });
  }

  deleteByPair(
    ownerId: string,
    contactId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<Prisma.BatchPayload> {
    return this.getClient(tx).contact.deleteMany({
      where: {
        ownerId,
        contactId,
      },
    });
  }

  findByPair(
    ownerId: string,
    contactId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<Contact | null> {
    return this.getClient(tx).contact.findUnique({
      where: {
        ownerId_contactId: { ownerId, contactId },
      },
    });
  }

  findContactsPaginated(
    ownerId: string,
    limit: number,
    cursor?: string,
    search?: string,
    tx?: Prisma.TransactionClient,
  ): Promise<ContactWithUser[]> {
    const where: Prisma.ContactWhereInput = {
      ownerId,
      contact: {
        ...(search
          ? {
              OR: [
                { name: { contains: search } },
                { username: { contains: search } },
              ],
            }
          : {}),
        // Exclude contacts where either side has blocked the other
        blocksReceived: {
          none: {
            blockerId: ownerId,
          },
        },
        blocksInitiated: {
          none: {
            blockedId: ownerId,
          },
        },
      },
    };

    return this.getClient(tx).contact.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        contact: {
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
            settings: {
              select: {
                avatarVisibility: true,
              },
            },
            contactsOwned: {
              where: {
                contactId: ownerId,
              },
              select: {
                id: true,
              },
            },
            blocksReceived: {
              where: {
                blockerId: ownerId,
              },
              select: {
                blockerId: true,
                createdAt: true,
              },
            },
          },
        },
      },
      take: limit + 1,
      ...(cursor
        ? {
            cursor: { id: cursor },
            skip: 1,
          }
        : {}),
    });
  }

  countContacts(ownerId: string, tx?: Prisma.TransactionClient) {
    return this.getClient(tx).contact.count({ where: { ownerId } });
  }
}
