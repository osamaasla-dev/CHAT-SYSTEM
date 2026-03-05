import { SearchUserByUsernameService } from './services/search-user-by-username.service';
import type { CurrentUserType } from 'src/auth/types/auth.types';
import { SearchUserDto } from './dto/search-user.dto';
export declare class SearchController {
    private readonly searchUserByUsernameService;
    constructor(searchUserByUsernameService: SearchUserByUsernameService);
    searchUserByUsername(user: CurrentUserType, search: SearchUserDto): Promise<import("./types/search-user.types").SearchUserResult>;
}
