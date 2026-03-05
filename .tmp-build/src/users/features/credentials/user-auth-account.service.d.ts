import { Prisma, User } from '@prisma/client';
import { UsersRepository } from '../../repositories/users.repository';
import { UsersService } from '../../users.service';
interface RefreshPendingUserParams {
    userId: string;
    name: string;
    hashedPassword: string;
    verificationDigest: string;
    verificationExpiresAt: Date;
    tx?: Prisma.TransactionClient;
}
export declare class UserAuthAccountService {
    private readonly usersRepository;
    private readonly usersService;
    constructor(usersRepository: UsersRepository, usersService: UsersService);
    createUser(data: Prisma.UserUncheckedCreateInput, tx?: Prisma.TransactionClient): Promise<User>;
    refreshPendingUser(params: RefreshPendingUserParams): Promise<User>;
    generateUniqueUsername(name: string): Promise<string>;
    updateLastLoginAt(userId: string, date?: Date, tx?: Prisma.TransactionClient): Promise<User>;
}
export {};
