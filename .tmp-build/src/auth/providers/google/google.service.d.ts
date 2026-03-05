import type { FastifyReply } from 'fastify';
import type { GoogleLoginResponse } from './services/google-init.service';
import { GoogleInitService } from './services/google-init.service';
import { GoogleCallbackService } from './services/google-callback.service';
export declare class GoogleService {
    private readonly googleInitService;
    private readonly googleCallbackService;
    constructor(googleInitService: GoogleInitService, googleCallbackService: GoogleCallbackService);
    initiateGoogleLogin(): Promise<GoogleLoginResponse>;
    handleGoogleCallback(code: string, state: string, response: FastifyReply): Promise<void>;
}
