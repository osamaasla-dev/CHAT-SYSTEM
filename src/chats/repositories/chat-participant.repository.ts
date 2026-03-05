import { Injectable } from '@nestjs/common';
import { ChatParticipant, Prisma } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class ChatParticipantRepository {
  constructor(private readonly prisma: PrismaService) {}

  private getClient(tx?: Prisma.TransactionClient) {
    return tx ?? this.prisma;
  }

  update(
    where: Prisma.ChatParticipantWhereUniqueInput,
    data: Prisma.ChatParticipantUpdateInput,
    tx?: Prisma.TransactionClient,
  ): Promise<ChatParticipant> {
    return this.getClient(tx).chatParticipant.update({ where, data });
  }
}
