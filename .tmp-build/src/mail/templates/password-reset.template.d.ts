import { EmailTemplateContent } from '../types/send-email.types';
interface PasswordResetTemplateParams {
    userName: string;
    resetLink: string;
}
export declare const buildPasswordResetEmail: (params: PasswordResetTemplateParams) => EmailTemplateContent;
export {};
