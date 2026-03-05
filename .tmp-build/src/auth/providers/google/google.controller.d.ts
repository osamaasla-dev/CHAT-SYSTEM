import type { FastifyReply } from 'fastify';
import { GoogleService } from './google.service';
import type { GoogleLoginResponse } from './services/google-init.service';
export declare class GoogleController {
    private readonly googleService;
    constructor(googleService: GoogleService);
    initiateGoogleLogin(): Promise<GoogleLoginResponse>;
    handleGoogleCallback(code: string, state: string, response: FastifyReply): Promise<void>;
}
