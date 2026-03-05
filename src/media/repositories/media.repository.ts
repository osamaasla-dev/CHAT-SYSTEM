import { Injectable } from '@nestjs/common';
import { Media, Prisma } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class MediaRepository {
  constructor(private readonly prisma: PrismaService) {}

  private getClient(tx?: Prisma.TransactionClient) {
    return tx ?? this.prisma;
  }

  create(
    data: Prisma.MediaUncheckedCreateInput,
    tx?: Prisma.TransactionClient,
  ): Promise<Media> {
    return this.getClient(tx).media.create({ data });
  }

  update(
    where: Prisma.MediaWhereUniqueInput,
    data: Prisma.MediaUpdateInput,
    tx?: Prisma.TransactionClient,
  ): Promise<Media> {
    return this.getClient(tx).media.update({ where, data });
  }

  findById(id: string, tx?: Prisma.TransactionClient): Promise<Media | null> {
    return this.getClient(tx).media.findUnique({ where: { id } });
  }
}
