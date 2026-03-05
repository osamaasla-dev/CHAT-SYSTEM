import type { FastifyReply } from 'fastify';
import type { CurrentUserType } from 'src/auth/types/auth.types';
import type { RequestWithCookies } from 'src/common/types/request.types';
import { ChangeEmailDto } from './dto/change-email.dto';
import { ChangeEmailService } from './services/change-email.service';
import { VerifyEmailService } from './services/verify-email.service';
export declare class EmailController {
    private readonly changeEmailService;
    private readonly verifyEmailService;
    constructor(changeEmailService: ChangeEmailService, verifyEmailService: VerifyEmailService);
    changeEmail(user: CurrentUserType, dto: ChangeEmailDto): Promise<void>;
    verifyEmail(request: RequestWithCookies, token: string, response: FastifyReply): Promise<void>;
}
