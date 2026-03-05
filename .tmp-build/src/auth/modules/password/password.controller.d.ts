import type { CurrentUserType } from 'src/auth/types/auth.types';
import { ChangePasswordDto } from './dto/change-password.dto';
import { RequestPasswordResetDto } from './dto/request-password-reset.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { ChangePasswordService } from './services/change-password.service';
import { RequestPasswordResetService } from './services/request-reset-password.service';
import { ResetPasswordService } from './services/reset-password.service';
export declare class PasswordController {
    private readonly changePasswordService;
    private readonly requestPasswordResetService;
    private readonly resetPasswordService;
    constructor(changePasswordService: ChangePasswordService, requestPasswordResetService: RequestPasswordResetService, resetPasswordService: ResetPasswordService);
    changePassword(user: CurrentUserType, dto: ChangePasswordDto): Promise<{
        message: string;
    }>;
    requestPasswordReset(dto: RequestPasswordResetDto): Promise<{
        message: string;
    }>;
    resetPassword(dto: ResetPasswordDto): Promise<{
        message: string;
    }>;
}
