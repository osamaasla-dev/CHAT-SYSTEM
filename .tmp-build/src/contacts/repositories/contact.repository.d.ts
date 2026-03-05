import { Contact, Prisma } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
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
export declare class ContactRepository {
    private readonly prisma;
    constructor(prisma: PrismaService);
    private getClient;
    create(data: Prisma.ContactUncheckedCreateInput, tx?: Prisma.TransactionClient): Promise<Contact>;
    delete(where: Prisma.ContactWhereUniqueInput, tx?: Prisma.TransactionClient): Promise<Contact>;
    findByPair(ownerId: string, contactId: string, tx?: Prisma.TransactionClient): Promise<Contact | null>;
    findContactsPaginated(ownerId: string, limit: number, cursor?: string, search?: string, tx?: Prisma.TransactionClient): Promise<ContactWithUser[]>;
    countContacts(ownerId: string, tx?: Prisma.TransactionClient): Prisma.PrismaPromise<number>;
}
