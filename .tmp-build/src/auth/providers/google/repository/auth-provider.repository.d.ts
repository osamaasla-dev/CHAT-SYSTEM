import { Prisma, AuthProviderType } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
export declare class AuthProviderRepository {
    private readonly prisma;
    constructor(prisma: PrismaService);
    private getClient;
    findByProvider(provider: AuthProviderType, providerId: string, tx?: Prisma.TransactionClient): Prisma.Prisma__AuthProviderClient<{
        id: string;
        createdAt: Date;
        userId: string;
        updatedAt: Date;
        provider: import("@prisma/client").$Enums.AuthProviderType;
        providerId: string;
    } | null, null, import("@prisma/client/runtime/client").DefaultArgs, Prisma.PrismaClientOptions>;
    findByUserId(userId: string, tx?: Prisma.TransactionClient): Prisma.PrismaPromise<{
        id: string;
        createdAt: Date;
        userId: string;
        updatedAt: Date;
        provider: import("@prisma/client").$Enums.AuthProviderType;
        providerId: string;
    }[]>;
    create(data: Prisma.AuthProviderUncheckedCreateInput, tx?: Prisma.TransactionClient): Prisma.Prisma__AuthProviderClient<{
        id: string;
        createdAt: Date;
        userId: string;
        updatedAt: Date;
        provider: import("@prisma/client").$Enums.AuthProviderType;
        providerId: string;
    }, never, import("@prisma/client/runtime/client").DefaultArgs, Prisma.PrismaClientOptions>;
    update(where: Prisma.AuthProviderWhereUniqueInput, data: Prisma.AuthProviderUpdateInput, tx?: Prisma.TransactionClient): Prisma.Prisma__AuthProviderClient<{
        id: string;
        createdAt: Date;
        userId: string;
        updatedAt: Date;
        provider: import("@prisma/client").$Enums.AuthProviderType;
        providerId: string;
    }, never, import("@prisma/client/runtime/client").DefaultArgs, Prisma.PrismaClientOptions>;
    delete(where: Prisma.AuthProviderWhereUniqueInput, tx?: Prisma.TransactionClient): Prisma.Prisma__AuthProviderClient<{
        id: string;
        createdAt: Date;
        userId: string;
        updatedAt: Date;
        provider: import("@prisma/client").$Enums.AuthProviderType;
        providerId: string;
    }, never, import("@prisma/client/runtime/client").DefaultArgs, Prisma.PrismaClientOptions>;
}
