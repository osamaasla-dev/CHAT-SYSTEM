import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { JwtPayload } from '../types/token.types';
export declare class RefreshTokenService {
    private readonly jwt;
    private readonly config;
    constructor(jwt: JwtService, config: ConfigService);
    sign(payload: JwtPayload): string;
    verify(token: string): JwtPayload;
}
