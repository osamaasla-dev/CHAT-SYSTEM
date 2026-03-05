import { Prisma } from '@prisma/client';
import { UsersRepository } from 'src/users/repositories/users.repository';
export interface CanViewAvatarParams {
    viewerId: string;
    ownerId: string;
    tx?: Prisma.TransactionClient;
}
export declare class CanViewAvatarViaUsersRepoService {
    private readonly usersRepository;
    private readonly logger;
    constructor(usersRepository: UsersRepository);
    canViewAvatar(params: CanViewAvatarParams): Promise<boolean>;
    private isViewerInContacts;
}
