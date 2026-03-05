import { SignupDto } from './dto/signup.dto';
import { SignupService } from './services/signup.service';
import type { FastifyReply } from 'fastify';
import { LoginDto } from './dto/login.dto';
import { LoginService } from './services/login.service';
export declare class AccountController {
    private readonly signupService;
    private readonly loginService;
    constructor(signupService: SignupService, loginService: LoginService);
    signup(dto: SignupDto): Promise<{
        id: string;
        email: string;
        name: string;
        role: import("@prisma/client").$Enums.UserRole;
    }>;
    login(dto: LoginDto, response: FastifyReply): Promise<{
        mfa_required: boolean;
    }>;
}
