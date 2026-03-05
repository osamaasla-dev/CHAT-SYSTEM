import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { JwtDecoded, JwtPayload } from '../types/token.types';
export declare class AccessTokenService {
    private readonly jwt;
    private readonly config;
    constructor(jwt: JwtService, config: ConfigService);
    sign(payload: JwtPayload): string;
    verify(token: string): JwtPayload;
    decode(token: string): JwtDecoded;
}
