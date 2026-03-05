import { PrismaService } from '../../prisma/prisma.service';
import { Prisma, Session } from '@prisma/client';
export declare class SessionRepository {
    private readonly prisma;
    constructor(prisma: PrismaService);
    private getClient;
    create(data: Prisma.SessionUncheckedCreateInput, tx?: Prisma.TransactionClient): Promise<Session>;
    updateMany(where: Prisma.SessionUpdateManyArgs['where'], data: Prisma.SessionUpdateManyMutationInput, tx?: Prisma.TransactionClient): Prisma.PrismaPromise<Prisma.BatchPayload>;
    findUnique(where: Prisma.SessionWhereUniqueInput, tx?: Prisma.TransactionClient): Promise<Session | null>;
    findMany(args: Prisma.SessionFindManyArgs, tx?: Prisma.TransactionClient): Promise<Session[]>;
    update(where: Prisma.SessionWhereUniqueInput, data: Prisma.SessionUpdateInput, tx?: Prisma.TransactionClient): Promise<Session>;
}
