import { GetMyProfileService } from './services/get-my-profile.service';
import type { CurrentUserType } from 'src/auth/types/auth.types';
import { ChangeProfileNameService } from './services/change-profile-name.service';
import { ChangeNameDto } from './dto/change-name.dto';
import { ChangeProfileAvatarService } from './services/change-profile-avatar.service';
import { DeleteProfileAvatarService } from './services/delete-profile-avatar.service';
import type { ChangeAvatarResult } from './types/my-profile.types';
import { ChangeAvatarDto } from './dto/change-avatar.dto';
export declare class ProfileController {
    private readonly getMyProfileService;
    private readonly changeProfileNameService;
    private readonly changeProfileAvatarService;
    private readonly deleteProfileAvatarService;
    constructor(getMyProfileService: GetMyProfileService, changeProfileNameService: ChangeProfileNameService, changeProfileAvatarService: ChangeProfileAvatarService, deleteProfileAvatarService: DeleteProfileAvatarService);
    getMe(user: CurrentUserType): Promise<import("./types/my-profile.types").MyProfileInfo>;
    changeName(user: CurrentUserType, body: ChangeNameDto): Promise<void>;
    changeAvatar(user: CurrentUserType, body: ChangeAvatarDto): Promise<ChangeAvatarResult>;
    deleteAvatar(user: CurrentUserType): Promise<void>;
}
