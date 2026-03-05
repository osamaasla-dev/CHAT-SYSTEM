import { MyProfileInfo } from '../types/my-profile.types';
import { RateLimitService } from 'src/common/services/rate-limit.service';
import { MediaUrlService } from 'src/media/services/media-url.service';
import { UsersRepository } from 'src/users/repositories/users.repository';
export declare class GetMyProfileService {
    private readonly rateLimitService;
    private readonly mediaUrlService;
    private readonly usersRepository;
    private readonly logger;
    constructor(rateLimitService: RateLimitService, mediaUrlService: MediaUrlService, usersRepository: UsersRepository);
    getByUserId(userId: string): Promise<MyProfileInfo>;
}
