import { Prisma, User } from '@prisma/client';
import { UsersRepository } from './repositories/users.repository';
export declare class UsersService {
    private readonly usersRepository;
    constructor(usersRepository: UsersRepository);
    findById(id: string, tx?: Prisma.TransactionClient): Promise<User | null>;
    findByUsername(username: string, tx?: Prisma.TransactionClient): Promise<User | null>;
    findByEmail(email: string, tx?: Prisma.TransactionClient): Promise<User | null>;
    findByPendingEmail(pendingEmail: string, tx?: Prisma.TransactionClient): Promise<User | null>;
    ensureUserExists(id: string, tx?: Prisma.TransactionClient): Promise<User>;
    updateLastSeenAt(userId: string, lastSeenAt?: Date, tx?: Prisma.TransactionClient): Promise<void>;
}
