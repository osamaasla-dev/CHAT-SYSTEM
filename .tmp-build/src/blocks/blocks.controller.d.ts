import type { CurrentUserType } from 'src/auth/types/auth.types';
import { GetBlockedUsersService } from './services/get-blocked-users.service';
import { GetBlockedUsersDto } from './dto/get-blocked-users.dto';
import { GetBlockedUsersCountService } from './services/get-blocked-users-count.service';
import { DeleteBlockService } from './services/delete-block.service';
import { CreateBlockService } from './services/create-block.service';
export declare class BlocksController {
    private readonly getBlockedUsersService;
    private readonly getBlockedUsersCountService;
    private readonly deleteBlockService;
    private readonly createBlockService;
    constructor(getBlockedUsersService: GetBlockedUsersService, getBlockedUsersCountService: GetBlockedUsersCountService, deleteBlockService: DeleteBlockService, createBlockService: CreateBlockService);
    getMyBlockedUsers(user: CurrentUserType, query: GetBlockedUsersDto): Promise<import("./types/blocked-users.types").BlockedUsersResult>;
    getMyBlockedUsersCount(user: CurrentUserType): Promise<{
        count: number;
    }>;
    createBlock(user: CurrentUserType, blockedUserId: string): Promise<void>;
    deleteBlock(user: CurrentUserType, blockedUserId: string): Promise<void>;
}
