import type { FastifyReply } from 'fastify';
import type { RequestWithCookies } from 'src/common/types/request.types';
import { MfaCodeDto } from './dto/mfa.code.dto';
import { CreateMfaChallengeService } from './services/create-mfa-challenge.service';
import { VerifyMfaChallengeService } from './services/verify-mfa-challenge.service';
export declare class MfaController {
    private readonly createMfaChallengeService;
    private readonly verifyMfaChallengeService;
    constructor(createMfaChallengeService: CreateMfaChallengeService, verifyMfaChallengeService: VerifyMfaChallengeService);
    createMfaChallenge(request: RequestWithCookies, response: FastifyReply): Promise<{
        expiresIn: number;
    }>;
    verifyMfaChallenge(request: RequestWithCookies, response: FastifyReply, dto: MfaCodeDto): Promise<{
        verified: boolean;
    }>;
}
