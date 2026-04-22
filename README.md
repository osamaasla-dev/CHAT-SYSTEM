# Realtime Chat Backend

Production-grade NestJS backend for a realtime chat system with MFA auth, idempotent messaging, receipts, notifications, and Socket.IO events.

## Stack
- NestJS 11 + Fastify
- TypeScript (strict)
- Prisma + SQLite (better-sqlite3)
- Upstash Redis REST
- Socket.IO
- Cloudinary (media)
- Resend (email)

## Architecture Rules
- Controllers are thin: input validation and service calls only.
- Services orchestrate use-cases with `execute(...)` style methods.
- Repositories own database access. No direct Prisma access from controllers/services.
- Cross-module access goes through exported services, not repositories.
- Multi-entity writes run inside transactions.
- Realtime events emit only after DB commit.

## Core Modules
- auth, sessions, users, settings
- chats, messages, notifications
- contacts, blocks, presence
- media, moderation
- websocket, common, logging, redis, prisma

## API Conventions
- Success: `{ "status": "success", "data": ... }`
- Error: `{ "status": "error", "statusCode": number, "message": string | string[] }`
- Pagination: `limit` + `cursor` with `meta.nextCursor`, max limit 50 unless a feature overrides it.

## Environment Variables
Required at startup (services validate on boot):
- `DATABASE_URL` (defaults to `file:./dev.db` if not set)
- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `JWT_REFRESH_SECRET`
- `JWT_REFRESH_EXPIRES_IN`
- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`
- `RESEND_API_KEY`
- `SENDER_EMAIL`
- `EMAIL_VERIFICATION_URL`
- `FRONTEND_PASSWORD_RESET_URL`
- `FRONTEND_EMAIL_REDIRECT_URL`
- `FRONTEND_GOOGLE_REDIRECT_URL`
- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `GOOGLE_REDIRECT_URI`
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

Optional:
- `GOOGLE_STATE_TOKEN_TTL_S`
- `MEDIA_URL_TTL_SECONDS`
- `MODAPI_SECRET_KEY`
- `NODE_ENV` (affects secure cookies)

## Runtime
- HTTP API: http://localhost:4000
- WebSocket gateway: Socket.IO namespace on the same host
- CORS: http://localhost:5173

## Feature Highlights
- Auth: signup, login with MFA, refresh/logout, session revoke, Google OAuth.
- Chats: private chat open/create, list with search and unread filter, clear/delete, mute.
- Messages: idempotent send (`clientMessageId`), receipts (delivered/seen), edit/delete, reactions, pagination.
- Notifications: unread count + realtime updates.
- WebSocket: authenticated connect, join/leave, typing, message events, receipt sync, presence.

## Local Setup
```bash
npm install

# Prisma (SQLite)
npx prisma migrate dev

# Start API
npm run dev
```

## Testing
- Unit tests (excludes `.e2e-spec.ts` by default):
  - `npm test`
- E2E tests:
  - `npm run test:e2e`
- Smoke/regression:
  - `node scripts/run-step3-smoke.cjs` (requires a running backend)

Feature testing coverage should include:
- Reactions: add/remove/change, reject duplicate emoji
- Messages: idempotent send, edit/delete windows, delivered/seen receipts
- Chats: private chat create, list, clear/delete, mute/unmute
- Auth/security: MFA challenge/verify and session safety

## Realtime Events
Socket.IO events cover:
- Message events: `message:new`, `message:edited`, `message:deleted`, `message:reaction:updated`
- Typing events: `chat:typing`
- Presence events: `chat:presence:update`
- Receipt events: `message:receipt:update`, `message:seen`, `message:sync-delivered`

## Project Structure
- `src/` application modules and shared infrastructure
- `prisma/` schema, migrations, and seed
- `test/` testing strategy and coverage checklists
- `scripts/` smoke and regression helpers
- `dist/` build output

## `src/` Architecture
- `auth/` authentication, MFA, tokens, OAuth, session entry points
- `sessions/` session lifecycle, revocation, introspection
- `users/` account, profile, search
- `settings/` privacy and notification settings
- `chats/` chat open/list/clear/delete/mute
- `messages/` send/edit/delete, receipts, reactions, pagination
- `notifications/` unread count and realtime updates
- `contacts/` contact management
- `blocks/` block/unblock flows
- `presence/` online/offline and presence state
- `media/` upload, delete, URLs
- `moderation/` text/image moderation
- `websocket/` gateway and realtime orchestration
- `common/` shared services, interceptors, filters
- `logging/` structured logging
- `redis/` Upstash Redis wrapper
- `prisma/` Prisma service and DB bootstrap

## Project Status
Stabilization and security hardening are tracked in `BACKEND_STABILIZATION_CHECKLIST.md`.
The architecture and contracts are defined in `AI_PROJECT_CONTEXT.md`.

## Infra Dependencies
- Redis (Upstash) for rate limits and MFA flows
- Cloudinary for media storage and signed URLs
- Resend for transactional email delivery

## Related Docs
- `test/TESTING_STRATEGY.md`
- `test/TEST_COVERAGE_CHECKLIST.md`
