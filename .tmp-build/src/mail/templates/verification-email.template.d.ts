import { EmailTemplateContent } from '../types/send-email.types';
interface VerificationTemplateParams {
    userName: string;
    verificationLink: string;
}
export declare const buildVerificationEmail: (params: VerificationTemplateParams) => EmailTemplateContent;
export {};
