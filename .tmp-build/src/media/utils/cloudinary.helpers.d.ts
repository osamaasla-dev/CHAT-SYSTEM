import { ConfigService } from '@nestjs/config';
import { UploadApiErrorResponse, UploadApiResponse } from 'cloudinary';
export declare function initializeCloudinary(configService: ConfigService): void;
export declare function toError(value: unknown, fallbackMessage: string): Error;
export declare function isDestroyResponse(value: unknown): value is UploadApiResponse | UploadApiErrorResponse;
export declare function ensureDestroyResponse(value: unknown): UploadApiResponse | UploadApiErrorResponse;
export declare function getDestroyResultStatus(response: UploadApiResponse | UploadApiErrorResponse): string;
