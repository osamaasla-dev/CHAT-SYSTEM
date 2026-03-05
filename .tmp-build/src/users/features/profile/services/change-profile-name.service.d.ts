import { UsersRepository } from 'src/users/repositories/users.repository';
import { UsersService } from 'src/users/users.service';
import { RateLimitService } from 'src/common/services/rate-limit.service';
export declare class ChangeProfileNameService {
    private readonly usersService;
    private readonly usersRepository;
    private readonly rateLimitService;
    private readonly logger;
    constructor(usersService: UsersService, usersRepository: UsersRepository, rateLimitService: RateLimitService);
    execute(userId: string, name: string): Promise<void>;
}
