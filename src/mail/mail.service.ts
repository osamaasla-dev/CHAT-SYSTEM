import {
  BadRequestException,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';
import { buildVerificationEmail } from './templates/verification-email.template';
import { buildPasswordResetEmail } from './templates/password-reset.template';
import { buildMfaCodeEmail } from './templates/mfa-code.template';
import {
  SendEmailPayload,
  VerificationEmailParams,
  PasswordResetEmailParams,
  MfaCodeEmailParams,
} from './types/send-email.types';
import { buildVerificationUrl } from './utils/mail';
import { generateToken } from 'src/common/utils/crypto-hash';

@Injectable()
export class MailService {
  private readonly resend: Resend;
  private readonly senderEmail: string;
  private readonly emailVerificationUrl: string;
  private readonly frontendPasswordResetUrl: string;
  private readonly logger = new Logger(MailService.name);

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.getRequiredConfig('RESEND_API_KEY');
    this.resend = new Resend(apiKey);

    const senderEmail = this.getRequiredConfig('SENDER_EMAIL');
    this.emailVerificationUrl = this.getRequiredHttpUrl(
      'EMAIL_VERIFICATION_URL',
    );
    this.frontendPasswordResetUrl = this.getRequiredHttpUrl(
      'FRONTEND_PASSWORD_RESET_URL',
    );

    this.senderEmail = senderEmail;
  }

  async sendVerificationEmail(params: VerificationEmailParams) {
    const recipientEmail = params.to.trim().toLowerCase();
    if (!recipientEmail) {
      throw new BadRequestException('INVALID_EMAIL');
    }

    const { rawToken, digest, expiresAt } = generateToken();
    const verificationUrl = buildVerificationUrl(
      rawToken,
      this.emailVerificationUrl,
    );
    const template = buildVerificationEmail({
      userName: params.userName,
      verificationLink: verificationUrl,
    });

    await this.sendEmail({ ...template, to: recipientEmail });
    return { rawToken, digest, expiresAt };
  }

  async sendPasswordResetEmail(params: PasswordResetEmailParams) {
    const recipientEmail = params.to.trim().toLowerCase();
    if (!recipientEmail) {
      throw new BadRequestException('INVALID_EMAIL');
    }

    const { rawToken, digest, expiresAt } = generateToken();
    const verificationUrl = buildVerificationUrl(
      rawToken,
      this.frontendPasswordResetUrl,
    );

    const template = buildPasswordResetEmail({
      userName: params.userName,
      resetLink: verificationUrl,
    });

    await this.sendEmail({ ...template, to: recipientEmail });
    return { rawToken, digest, expiresAt };
  }

  async sendMfaCodeEmail(params: MfaCodeEmailParams) {
    const recipientEmail = params.to.trim().toLowerCase();
    if (!recipientEmail) {
      throw new BadRequestException('INVALID_EMAIL');
    }

    const template = buildMfaCodeEmail({
      userName: params.userName,
      code: params.code,
    });

    return await this.sendEmail({ ...template, to: recipientEmail });
  }

  async sendEmail(payload: SendEmailPayload) {
    try {
      return await this.resend.emails.send({
        from: this.senderEmail,
        to: payload.to,
        subject: payload.subject,
        html: payload.html,
        text: payload.text,
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'UNKNOWN_ERROR';
      this.logger.error(`Failed to send email via Resend: ${errorMessage}`);
      throw new ServiceUnavailableException('EMAIL_PROVIDER_UNAVAILABLE');
    }
  }

  private getRequiredConfig(key: string): string {
    const value = this.configService.get<string>(key)?.trim();
    if (!value) {
      this.logger.error(`${key} is not configured`);
      throw new Error(`${key} is not configured`);
    }

    return value;
  }

  private getRequiredHttpUrl(key: string): string {
    const value = this.getRequiredConfig(key);

    try {
      const url = new URL(value);
      if (!['http:', 'https:'].includes(url.protocol)) {
        throw new Error(`Invalid protocol for ${key}`);
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'UNKNOWN_ERROR';
      this.logger.error(`${key} is invalid: ${errorMessage}`);
      throw new Error(`${key} is invalid`);
    }

    return value;
  }
}
