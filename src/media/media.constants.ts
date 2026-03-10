export const CLOUDINARY_PROVIDER = 'CLOUDINARY_PROVIDER';

export const MEDIA_RATE_LIMITS = {
  upload: {
    keyPrefix: 'media:upload',
    limit: 30,
    windowSeconds: 60,
  },
} as const;
