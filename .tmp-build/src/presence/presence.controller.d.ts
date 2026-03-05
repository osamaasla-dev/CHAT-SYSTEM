import { UserStateService } from './services/user-state.service';
import type { CurrentUserType } from 'src/auth/types/auth.types';
export declare class PresenceController {
    private readonly userStateService;
    constructor(userStateService: UserStateService);
    getUserPresence(user: CurrentUserType, userId: string): Promise<import("./services/user-state.service").UserState | null>;
}
