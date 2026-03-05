import { ConfigService } from '@nestjs/config';
export declare const buildGoogleStateKey: (digest: string) => string;
export declare const resolveGoogleStateTtlSeconds: (configService: ConfigService) => number;
