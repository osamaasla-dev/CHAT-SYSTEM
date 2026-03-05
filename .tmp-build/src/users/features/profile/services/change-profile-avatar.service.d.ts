import { UsersService } from 'src/users/users.service';
import { UsersRepository } from 'src/users/repositories/users.repository';
import { AvatarMediaService } from 'src/media/services/avatar-media.service';
import type { ChangeAvatarParams, ChangeAvatarResult } from '../types/my-profile.types';
import { RateLimitService } from 'src/common/services/rate-limit.service';
import { PrismaService } from 'src/prisma/prisma.service';
export declare class ChangeProfileAvatarService {
    private readonly usersService;
    private readonly usersRepository;
    private readonly avatarMediaService;
    private readonly rateLimitService;
    private readonly prisma;
    private readonly logger;
    constructor(usersService: UsersService, usersRepository: UsersRepository, avatarMediaService: AvatarMediaService, rateLimitService: RateLimitService, prisma: PrismaService);
    execute(params: ChangeAvatarParams): Promise<ChangeAvatarResult>;
}
