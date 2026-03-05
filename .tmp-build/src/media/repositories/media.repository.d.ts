import { Media, Prisma } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
export declare class MediaRepository {
    private readonly prisma;
    constructor(prisma: PrismaService);
    private getClient;
    create(data: Prisma.MediaUncheckedCreateInput, tx?: Prisma.TransactionClient): Promise<Media>;
    update(where: Prisma.MediaWhereUniqueInput, data: Prisma.MediaUpdateInput, tx?: Prisma.TransactionClient): Promise<Media>;
    findById(id: string, tx?: Prisma.TransactionClient): Promise<Media | null>;
}
