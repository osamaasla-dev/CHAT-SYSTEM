import { DeleteAccountService } from './services/delete-account.service';
import type { CurrentUserType } from 'src/auth/types/auth.types';
import { CancelDeleteAccountService } from './services/cancel-delete-account.service';
import { DeactivateAccountService } from './services/deactivate-account.service';
import { ReactivateAccountService } from './services/reactivate-account.service';
export declare class AccountController {
    private readonly deleteAccountService;
    private readonly cancelDeleteAccountService;
    private readonly deactivateAccountService;
    private readonly reactivateAccountService;
    constructor(deleteAccountService: DeleteAccountService, cancelDeleteAccountService: CancelDeleteAccountService, deactivateAccountService: DeactivateAccountService, reactivateAccountService: ReactivateAccountService);
    deleteAccount(user: CurrentUserType): Promise<void>;
    cancelDelete(user: CurrentUserType): Promise<void>;
    deactivate(user: CurrentUserType): Promise<void>;
    reactivate(user: CurrentUserType): Promise<void>;
}
