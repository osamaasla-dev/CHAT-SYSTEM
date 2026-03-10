import { Injectable } from '@nestjs/common';
import { LogLevel } from '@prisma/client';
import { LoggingService } from 'src/logging/logging.service';

@Injectable()
export class GoogleLoggingService {
  constructor(private readonly loggingService: LoggingService) {}

  googleLoginInitiated(userId: string, email: string) {
    return this.loggingService.logEvent({
      type: 'GOOGLE_LOGIN_INITIATED',
      level: LogLevel.INFO,
      userId,
      context: { email },
    });
  }

  googleLoginSuccess(userId: string, email: string) {
    return this.loggingService.logEvent({
      type: 'GOOGLE_LOGIN_SUCCESS',
      level: LogLevel.INFO,
      userId,
      context: { email },
    });
  }

  googleLoginFailed(error: string) {
    return this.loggingService.logEvent({
      type: 'GOOGLE_LOGIN_FAILED',
      level: LogLevel.ERROR,
      context: { error },
    });
  }

  googleCallbackReceived(code: string, state: string) {
    const codePreview = code.length > 6 ? `${code.slice(0, 6)}...` : code;
    const statePreview =
      state.length > 10 ? `${state.slice(0, 6)}...${state.slice(-4)}` : state;

    return this.loggingService.logEvent({
      type: 'GOOGLE_CALLBACK_RECEIVED',
      level: LogLevel.INFO,
      context: { code: codePreview, state: statePreview },
    });
  }

  googleUserCreated(userId: string, email: string) {
    return this.loggingService.logEvent({
      type: 'GOOGLE_USER_CREATED',
      level: LogLevel.INFO,
      userId,
      context: { email },
    });
  }

  googleUserLinked(userId: string, email: string) {
    return this.loggingService.logEvent({
      type: 'GOOGLE_USER_LINKED',
      level: LogLevel.INFO,
      userId,
      context: { email },
    });
  }
}
