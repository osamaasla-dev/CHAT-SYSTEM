"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var MailService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.MailService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const resend_1 = require("resend");
const verification_email_template_1 = require("./templates/verification-email.template");
const password_reset_template_1 = require("./templates/password-reset.template");
const mfa_code_template_1 = require("./templates/mfa-code.template");
const mail_1 = require("./utils/mail");
const crypto_hash_1 = require("src/common/utils/crypto-hash");
let MailService = MailService_1 = class MailService {
    configService;
    resend;
    senderEmail;
    logger = new common_1.Logger(MailService_1.name);
    constructor(configService) {
        this.configService = configService;
        const apiKey = this.configService.get('RESEND_API_KEY');
        if (!apiKey) {
            this.logger.error('RESEND_API_KEY is not configured');
            throw new common_1.BadRequestException();
        }
        this.resend = new resend_1.Resend(apiKey);
        const senderEmail = this.configService.get('SENDER_EMAIL');
        if (!senderEmail) {
            this.logger.error('SENDER_EMAIL is not configured');
            throw new common_1.BadRequestException();
        }
        this.senderEmail = senderEmail;
    }
    async sendVerificationEmail(params) {
        const url = this.configService.get('EMAIL_VERIFICATION_URL');
        if (!url) {
            this.logger.error('EMAIL_VERIFICATION_URL is not configured');
            throw new common_1.BadRequestException();
        }
        const { rawToken, digest, expiresAt } = (0, crypto_hash_1.generateToken)();
        const verificationUrl = (0, mail_1.buildVerificationUrl)(rawToken, url);
        const template = (0, verification_email_template_1.buildVerificationEmail)({
            userName: params.userName,
            verificationLink: verificationUrl,
        });
        await this.sendEmail({ ...template, to: params.to });
        return { rawToken, digest, expiresAt };
    }
    async sendPasswordResetEmail(params) {
        const url = this.configService.get('FRONTEND_PASSWORD_RESET_URL');
        if (!url) {
            this.logger.error('FRONTEND_PASSWORD_RESET_URL is not configured');
            throw new common_1.BadRequestException();
        }
        const { rawToken, digest, expiresAt } = (0, crypto_hash_1.generateToken)();
        const verificationUrl = (0, mail_1.buildVerificationUrl)(rawToken, url);
        const template = (0, password_reset_template_1.buildPasswordResetEmail)({
            userName: params.userName,
            resetLink: verificationUrl,
        });
        await this.sendEmail({ ...template, to: params.to });
        return { rawToken, digest, expiresAt };
    }
    async sendMfaCodeEmail(params) {
        const template = (0, mfa_code_template_1.buildMfaCodeEmail)({
            userName: params.userName,
            code: params.code,
        });
        return await this.sendEmail({ ...template, to: params.to });
    }
    async sendEmail(payload) {
        try {
            return await this.resend.emails.send({
                from: this.senderEmail,
                to: payload.to,
                subject: payload.subject,
                html: payload.html,
                text: payload.text,
            });
        }
        catch (error) {
            this.logger.error('Failed to send email via Resend', error);
            throw error;
        }
    }
};
exports.MailService = MailService;
exports.MailService = MailService = MailService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], MailService);
//# sourceMappingURL=mail.service.js.map