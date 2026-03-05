import { ConfigService } from '@nestjs/config';
import { SendEmailPayload, VerificationEmailParams, PasswordResetEmailParams, MfaCodeEmailParams } from './types/send-email.types';
export declare class MailService {
    private readonly configService;
    private readonly resend;
    private readonly senderEmail;
    private readonly logger;
    constructor(configService: ConfigService);
    sendVerificationEmail(params: VerificationEmailParams): Promise<{
        rawToken: string;
        digest: string;
        expiresAt: Date;
    }>;
    sendPasswordResetEmail(params: PasswordResetEmailParams): Promise<{
        rawToken: string;
        digest: string;
        expiresAt: Date;
    }>;
    sendMfaCodeEmail(params: MfaCodeEmailParams): Promise<import("resend").CreateEmailResponse>;
    sendEmail(payload: SendEmailPayload): Promise<import("resend").CreateEmailResponse>;
}
