import { UsersService } from 'src/users/users.service';
import { UsersRepository } from 'src/users/repositories/users.repository';
import { RateLimitService } from 'src/common/services/rate-limit.service';
import { LoggingService } from 'src/logging/logging.service';
export declare class CancelDeleteAccountService {
    private readonly usersService;
    private readonly usersRepository;
    private readonly rateLimitService;
    private readonly loggingService;
    private readonly logger;
    constructor(usersService: UsersService, usersRepository: UsersRepository, rateLimitService: RateLimitService, loggingService: LoggingService);
    execute(userId: string): Promise<void>;
}
