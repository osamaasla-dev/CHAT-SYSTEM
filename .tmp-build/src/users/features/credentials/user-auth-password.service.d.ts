import { Prisma, User } from '@prisma/client';
import { UsersRepository } from '../../repositories/users.repository';
import { UsersService } from '../../users.service';
interface ResetTokenPayload {
    userId: string;
    digest: string;
    expiresAt: Date;
    tx?: Prisma.TransactionClient;
}
export declare class UserAuthPasswordService {
    private readonly usersRepository;
    private readonly usersService;
    constructor(usersRepository: UsersRepository, usersService: UsersService);
    findByResetPasswordTokenDigest(digest: string, tx?: Prisma.TransactionClient): Promise<User | null>;
    setResetPasswordToken(payload: ResetTokenPayload): Promise<User>;
    clearResetPasswordToken(userId: string, tx?: Prisma.TransactionClient): Promise<User>;
    updatePassword(userId: string, hashedPassword: string, tx?: Prisma.TransactionClient): Promise<User>;
    changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void>;
}
export {};
