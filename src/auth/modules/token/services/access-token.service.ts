import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { JwtDecoded, JwtPayload } from '../types/token.types';
import type { StringValue } from 'ms';

@Injectable()
export class AccessTokenService {
  private readonly jwtSecret: string;
  private readonly jwtExpiresIn: StringValue | number;

  constructor(
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {
    const jwtSecret = this.config.get<string>('JWT_SECRET')?.trim();
    const jwtExpiresIn = this.config.get<string>('JWT_EXPIRES_IN')?.trim();

    if (!jwtSecret || !jwtExpiresIn) {
      throw new Error('JWT access token configuration is not complete');
    }

    this.jwtSecret = jwtSecret;
    this.jwtExpiresIn = jwtExpiresIn as StringValue;
  }

  sign(payload: JwtPayload) {
    return this.jwt.sign(payload, {
      secret: this.jwtSecret,
      expiresIn: this.jwtExpiresIn,
    });
  }

  verify(token: string) {
    return this.jwt.verify<JwtPayload>(token, {
      secret: this.jwtSecret,
    });
  }

  decode(token: string) {
    return this.jwt.decode<JwtDecoded>(token);
  }
}
