import path from 'path';

const testDbPath = path.resolve(__dirname, '../prisma/test.db');

process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = `file:${testDbPath}`;

process.env.JWT_SECRET = 'test-jwt-secret';
process.env.JWT_EXPIRES_IN = '15m';
process.env.JWT_REFRESH_SECRET = 'test-jwt-refresh-secret';
process.env.JWT_REFRESH_EXPIRES_IN = '7d';
process.env.COOKIE_SECRET = 'test-cookie-secret';

process.env.FRONTEND_URL = 'http://localhost:5173';
process.env.FRONTEND_EMAIL_REDIRECT_URL = 'http://localhost:5173/email/verify';
process.env.FRONTEND_PASSWORD_RESET_URL =
  'http://localhost:5173/password/reset';
process.env.FRONTEND_GOOGLE_REDIRECT_URL = 'http://localhost:5173';
process.env.BACKEND_URL = 'http://localhost:4000';
process.env.EMAIL_VERIFICATION_URL = 'http://localhost:4000/auth/email/verify';

process.env.UPSTASH_REDIS_REST_URL = 'http://localhost:8079';
process.env.UPSTASH_REDIS_REST_TOKEN = 'test-redis-token';

process.env.RESEND_API_KEY = 'test-resend-key';
process.env.SENDER_EMAIL = 'Test <test@example.com>';

process.env.CLOUDINARY_CLOUD_NAME = 'test-cloud';
process.env.CLOUDINARY_API_KEY = 'test-cloud-key';
process.env.CLOUDINARY_API_SECRET = 'test-cloud-secret';

process.env.MODAPI_SECRET_KEY = 'test-modapi-key';
process.env.MODAPI_WEBHOOK_SECRET = 'test-modapi-webhook';

process.env.GOOGLE_CLIENT_ID = 'test-google-client';
process.env.GOOGLE_CLIENT_SECRET = 'test-google-secret';
process.env.GOOGLE_REDIRECT_URI = 'http://localhost:4000/auth/google/callback';
