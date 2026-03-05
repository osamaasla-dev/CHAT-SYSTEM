import { EmailTemplateContent } from '../types/send-email.types';
interface MfaCodeTemplateParams {
    userName: string;
    code: string;
}
export declare const buildMfaCodeEmail: (params: MfaCodeTemplateParams) => EmailTemplateContent;
export {};
