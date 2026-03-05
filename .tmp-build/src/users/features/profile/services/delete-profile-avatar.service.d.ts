import { UsersService } from 'src/users/users.service';
import { UsersRepository } from 'src/users/repositories/users.repository';
import { MediaDeleteService } from 'src/media/services/media-delete.service';
import { RateLimitService } from 'src/common/services/rate-limit.service';
import { PrismaService } from 'src/prisma/prisma.service';
export declare class DeleteProfileAvatarService {
    private readonly usersService;
    private readonly usersRepository;
    private readonly mediaDeleteService;
    private readonly rateLimitService;
    private readonly prisma;
    private readonly logger;
    constructor(usersService: UsersService, usersRepository: UsersRepository, mediaDeleteService: MediaDeleteService, rateLimitService: RateLimitService, prisma: PrismaService);
    execute(userId: string): Promise<void>;
}
