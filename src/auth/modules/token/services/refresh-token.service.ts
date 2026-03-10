import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { JwtPayload } from '../types/token.types';
import type { StringValue } from 'ms';

@Injectable()
export class RefreshTokenService {
  private readonly jwtRefreshSecret: string;
  private readonly jwtRefreshExpiresIn: StringValue | number;

  constructor(
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {
    const jwtRefreshSecret = this.config
      .get<string>('JWT_REFRESH_SECRET')
      ?.trim();
    const jwtRefreshExpiresIn = this.config
      .get<string>('JWT_REFRESH_EXPIRES_IN')
      ?.trim();

    if (!jwtRefreshSecret || !jwtRefreshExpiresIn) {
      throw new Error('JWT refresh token configuration is not complete');
    }

    this.jwtRefreshSecret = jwtRefreshSecret;
    this.jwtRefreshExpiresIn = jwtRefreshExpiresIn as StringValue;
  }

  sign(payload: JwtPayload) {
    return this.jwt.sign(payload, {
      secret: this.jwtRefreshSecret,
      expiresIn: this.jwtRefreshExpiresIn,
    });
  }

  verify(token: string) {
    try {
      return this.jwt.verify<JwtPayload>(token, {
        secret: this.jwtRefreshSecret,
      });
    } catch {
      throw new UnauthorizedException('INVALID_REFRESH_TOKEN');
    }
  }
}
