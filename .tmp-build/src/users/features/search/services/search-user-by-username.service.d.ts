import { UsersRepository } from 'src/users/repositories/users.repository';
import { SearchUserResult } from '../types/search-user.types';
import { RateLimitService } from 'src/common/services/rate-limit.service';
import { CanViewAvatarViaUsersRepoService } from 'src/users/features/profile/services/can-view-avatar-via-users-repo.service';
import { MediaUrlService } from 'src/media/services/media-url.service';
export declare class SearchUserByUsernameService {
    private readonly usersRepository;
    private readonly rateLimitService;
    private readonly canViewAvatarService;
    private readonly mediaUrlService;
    constructor(usersRepository: UsersRepository, rateLimitService: RateLimitService, canViewAvatarService: CanViewAvatarViaUsersRepoService, mediaUrlService: MediaUrlService);
    execute(currentUserId: string, username: string): Promise<SearchUserResult>;
}
