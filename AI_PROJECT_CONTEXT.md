# AI Project Context

## Purpose
This document is the working contract for any AI model or developer that will continue this backend.  
Use it as the default source of truth for architecture, naming, style, error behavior, and implementation rules.

## Project Snapshot
- Stack: NestJS 11 + Fastify + TypeScript + Prisma + SQLite (`better-sqlite3`) + Upstash Redis + Socket.IO + Cloudinary.
- Architecture type: modular monolith organized by domain (`auth`, `users`, `media`, `chats`, `settings`, etc.).
- Runtime:
  - REST API on port `4000`.
  - WebSocket gateway with CORS for `http://localhost:5173`.
  - Global request validation and response/error normalization.

## Architectural Decisions Rationale
1. Why modular monolith instead of microservices
- The codebase has strong domain modules and clear boundaries already, while still sharing DB transactions and request context.
- Current feature set (auth/sessions/chats/settings/media) benefits from low-latency in-process calls and simpler deployment/ops.
- This keeps delivery speed high and avoids distributed-system overhead (service discovery, retries, cross-service consistency).
- Rule: do not split to microservices unless there is a measured scaling/ownership bottleneck.

2. Why SQLite instead of Postgres (current intentional choice)
- Current datasource is explicitly SQLite in Prisma, optimized for local/dev velocity and low operational complexity.
- Adapter choice (`better-sqlite3`) reduces infra friction and keeps onboarding simple.
- Tradeoff acknowledged: horizontal write scale and advanced concurrency controls are more limited than Postgres.
- Rule: keep SQLite unless product requirements force migration; do not propose DB switch as a default "improvement".

3. Why Redis REST (Upstash) instead of TCP Redis client
- Project uses Upstash REST credentials and HTTP-based access pattern by design.
- This suits serverless/flexible deployments and removes persistent TCP connection management.
- Current usage (rate limits, presence sets, counters, cache-like helpers) fits REST-based command patterns well.
- Rule: keep REST client unless latency/throughput measurements justify moving to a persistent TCP client.

4. Why JWT + Session coupling
- JWT gives stateless auth, but session table adds revocation, rotation, and device/session control.
- `JwtSessionGuard` enforces session validity beyond token signature check.
- This design supports logout-all, revoke-session, refresh rotation, and better security visibility.
- Rule: authenticated flows must preserve both layers (token validity + session validity).

## Core Architecture Rules
1. Keep controllers thin.
- Controllers should only parse request input and call services.
- Business logic belongs in services.

2. Use service-first workflows.
- Main use-case service method name is usually `execute(...)`.
- Query-oriented service methods may use clear names like `getByUserId`, `ensurePrivateChat`.

3. Use repository layer for Prisma access.
- Each domain has repositories for DB operations.
- Repositories accept optional `tx?: Prisma.TransactionClient`.
- Pattern used in repositories:
  - `private getClient(tx?) { return tx ?? this.prisma; }`
- Services coordinate transactions and pass `tx` down.

4. Keep modules domain-scoped.
- Every domain module wires its own controllers/providers/repositories.
- Shared concerns live in shared modules (`CommonModule`, `PrismaModule`, `RedisModule`, `SessionsModule`).

5. Request context is first-class.
- `RequestContextMiddleware` captures request metadata (requestId, ip, user-agent, method, path, duration).
- `RequestContextInterceptor` injects authenticated `userId`.
- Request-scoped services (`RequestContextService`, `LoggingService`) consume this data.

6. Response contract is globally normalized.
- Success responses are wrapped by `ResponseInterceptor`:
  - `{ "status": "success", "data": ... }`
- Errors are normalized by `HttpErrorFilter`:
  - `{ "status": "error", "statusCode": number, "message": string | string[] }`

7. Defense in depth for throttling.
- Global throttler exists in `AppModule` (`ttl=60`, `limit=5`).
- Feature-level rate limiting also exists through `RateLimitService` + Redis counters.

8. Auth/session are coupled by design.
- HTTP endpoints typically use both `JwtAuthGuard` and `JwtSessionGuard`.
- JWT validity alone is not enough; session revocation is checked.

9. Soft-delete pattern is used in multiple domains.
- Records are often marked with `deletedAt` instead of immediate hard delete.
- Services may still delete external assets (example: Cloudinary) after soft delete.

## Request Lifecycle (HTTP)
1. Fastify receives request.
2. `RequestContextMiddleware` stores request metadata.
3. Guards run (`JwtAuthGuard`, then `JwtSessionGuard` where applied).
4. DTO validation runs via global `ValidationPipe` (`whitelist`, `forbidNonWhitelisted`, `transform`).
5. Controller delegates to service.
6. Service may enforce Redis rate limits and log start/success/failure.
7. `ResponseInterceptor` wraps success payload.
8. `HttpErrorFilter` normalizes thrown exceptions.

## Explicit Transaction Policy
1. When to use `prisma.$transaction`
- Use transactions for any use case that mutates more than one entity/table or combines DB mutation with dependent state updates.
- Use transactions when correctness depends on all-or-nothing behavior.
- Existing examples already follow this in chat creation and profile avatar replacement flows.

2. Mandatory rule for multi-entity mutations
- Multi-entity mutations must always be transactional.
- If service A writes entity X and entity Y in one business action, both writes must be under one transaction boundary.

3. Rule for read-only flows
- Read-only operations must NOT open transactions.
- Pure reads should query via repositories directly without `prisma.$transaction`.

4. Transaction propagation pattern
- Start transaction at orchestrating service layer.
- Pass `tx` through service/repository method signatures (`tx?: Prisma.TransactionClient`).
- Repositories must call `getClient(tx)` and never create nested transaction boundaries.

## Folder Structure Rules
- Root:
  - `src/` application code
  - `prisma/` schema and seed
  - `test/` e2e jest config
- `src/<domain>/` usually contains:
  - `*.module.ts`
  - `*.controller.ts` (if REST/WebSocket exposure needed)
  - `services/` use-case and domain services
  - `repositories/` DB access abstractions
  - `dto/` request DTOs (class-validator)
  - `types/` local types/payload contracts
  - `constants/` rate limits and domain constants
  - `utils/` pure helpers
- `src/users/features/*` and `src/settings/features/*` show nested feature modules within a domain.
- `src/common/` holds cross-cutting concerns:
  - middleware, interceptors, filters, validations, shared services.

## Pagination Standard
1. Primary standard
- Use cursor-based pagination, not offset (`skip`) pagination, for list endpoints.
- Request query params:
  - `limit` (optional, integer, min 1)
  - `cursor` (optional, string id)

2. Limits policy
- Default limit: `20`.
- Max limit: `50`.
- Clamp user input to `[1..50]`.

3. Query implementation pattern
- Repository fetch uses `take: limit + 1`.
- If `cursor` exists, apply it as id cursor.
- Service computes:
  - `nextCursor = rows.length > limit ? rows.pop()!.id : null`
- Return envelope:
  - `{ items: [...], meta: { limit, nextCursor } }`

4. Consistency rule
- New list endpoints must follow the same `limit/cursor/meta.nextCursor` contract.
- Do not introduce endpoint-specific pagination formats unless absolutely required.

## Naming Conventions
### Files and folders
- Kebab-case file names with role suffix:
  - `create-contact.service.ts`
  - `chat.repository.ts`
  - `update-privacy-settings.dto.ts`
- Feature folders use plural nouns or capability names (`services`, `repositories`, `constants`, `types`).

### Classes and symbols
- Class names: PascalCase + role suffix (`CreateBlockService`, `UsersRepository`, `JwtSessionGuard`).
- Constants that represent config sets: UPPER_SNAKE_CASE (`ACCOUNT_RATE_LIMITS`, `CHAT_RATE_LIMITS`).
- Nested keys inside config objects: mostly `camelCase` (`changeAvatar`, `deleteContact`).

### Methods
- Command actions: `execute(...)`.
- Query actions: `find*`, `get*`, `ensure*`, `count*`, `is*`.
- Repository CRUD methods stay simple and explicit (`create`, `findUnique`, `update`, `delete`).

### Routes
- Resource-oriented route names with explicit action segments where needed:
  - `/profile/me`
  - `/profile/avatar/change`
  - `/chats/:chatId/clear`
  - `/settings/privacy`

## Error Handling Patterns
1. Exception types
- `BadRequestException` for business rule violations and generic operation failure.
- `UnauthorizedException` for auth/session issues.
- `NotFoundException` for missing entities in some flows (`MEDIA_NOT_FOUND`).
- `ThrottlerException` from `RateLimitService` for rate-limit breach.

2. Message style
- Many failures use machine-like tokens (`FAILED`, `USER_NOT_FOUND`, `NO_CHANGES_PROVIDED`).
- Some places still use human sentences (`Invalid contact operation`, `File is required`, `Session revoked`).
- Result: partially standardized, not fully uniform yet.

3. Typical service pattern
- Log "started".
- Validate input/preconditions.
- Enforce rate limit (if applicable).
- Run repository/side effects in `try/catch`.
- Log detailed error server-side.
- Throw client-facing exception (often generic token like `FAILED`).

4. Global response shape
- Never bypass `HttpErrorFilter` contract for HTTP routes.
- Client should always receive normalized `status` field (`success` or `error`).

## Code Style Decisions
1. TypeScript strictness
- `strict: true`, `noImplicitAny: true`, `strictNullChecks: true`.
- `noUnusedLocals` and `noUnusedParameters` are enabled.
- Path alias `src/*` is used heavily for imports.

2. Linting and formatting
- ESLint + TypeScript type-aware rules + Prettier integration.
- Prettier uses single quotes and trailing commas.
- `@typescript-eslint/no-explicit-any` is intentionally off.
- Some unsafe rules are warnings, not errors.

3. Validation strategy
- DTOs use `class-validator`.
- Custom reusable validators in `src/common/validations` (`ValidEmail`, `ValidName`, `StrongPassword`).
- Global validation pipe strips unknown fields and rejects non-whitelisted input.

4. Logging style
- Services typically instantiate `private readonly logger = new Logger(ServiceName)`.
- Log levels: `log`, `warn`, `error`.
- Consistent start/success/failure log points are common.

5. Asynchrony style
- Methods are async and return `Promise<...>`.
- Controllers sometimes use `return await`, but core expectation is readable async flow.

## Idempotency and Concurrency Notes
1. Idempotent operations policy
- Operations that represent "set state" should be idempotent when retried (especially realtime/session/presence related flows).
- Delete/revoke-style operations should be safe to repeat and return stable outcomes.
- Event emission should happen after state transition is confirmed, not before.

2. Race-condition handling
- For flows with concurrent requests (chat open/create, refresh rotation, presence updates), rely on DB uniqueness + transactional checks.
- Prefer "check + write" inside one transaction when both are needed.
- Treat unique constraint conflict as expected concurrency signal, then resolve by re-read or map to domain-safe response.

3. Unique constraint expectations
- These constraints are part of correctness, not just schema:
  - Private chat uniqueness via `Chat.privateKey`.
  - Contact uniqueness via `Contact(ownerId, contactId)`.
  - Block uniqueness via `Block(blockerId, blockedId)`.
  - Receipt uniqueness via `MessageReceipt(messageId, userId)`.
  - Reaction uniqueness via `MessageReaction(messageId, userId, emoji)`.
- New domain invariants should be backed by DB unique indexes when possible.

4. Redis concurrency expectations
- Redis counters/sets are used for rate limiting and presence snapshots.
- Design Redis interactions assuming eventual consistency across rapid websocket connect/disconnect bursts.
- Do not depend on Redis updates alone for critical relational invariants; keep source of truth in DB where needed.

## Domain and Data Model Notes
- Core entities in Prisma: `User`, `Session`, `AuthProvider`, `Chat`, `ChatParticipant`, `Message`, `Media`, `PrivacySettings`, `NotificationSettings`, `Block`, `Contact`, `Log`.
- Enum-driven business logic is important (`UserStatus`, `PrivacyLevel`, `ChatType`, `MediaContext`, etc.).
- Privacy and block relationships affect visibility and search behavior.
- Presence is modeled with Redis/session state + websocket broadcasting.

## Infrastructure and Integration Rules
- Database: SQLite through Prisma adapter (`@prisma/adapter-better-sqlite3`).
- Cache/rate limiting/presence helpers: Upstash Redis REST API.
- Media storage: Cloudinary (`authenticated` asset type for uploads/deletes).
- Email: Resend templates/services.
- OAuth provider currently includes Google module flow.

## Performance Guardrails
1. Query shape
- Avoid N+1 query patterns in services.
- Prefer batching or richer single queries when iterating over lists.
- Keep repository methods optimized for caller use-cases.

2. Prisma fetch strategy
- Prefer `select` for minimal fields over broad `include` when full relation objects are not required.
- Avoid over-fetching nested relations by default.
- Keep payloads lean at query time, not by trimming large objects after fetch.

3. Transactions and performance
- Do not wrap read-only paths in transactions.
- Keep transactional scopes short and focused on required writes.

4. Pagination and list performance
- All large lists must use the cursor standard in this document.
- Enforce sane `limit` caps and avoid unbounded list reads.

5. External services
- Treat Cloudinary/Redis/network calls as expensive boundaries.
- Keep external calls out of hot loops when possible; batch or precompute where feasible.

## Environment Variables (required in practice)
- Frontend/backend URLs:
  - `FRONTEND_URL`, `FRONTEND_EMAIL_REDIRECT_URL`, `FRONTEND_PASSWORD_RESET_URL`, `EMAIL_VERIFICATION_URL`, `BACKEND_URL`
- Runtime/security:
  - `NODE_ENV`, `COOKIE_SECRET`
- JWT:
  - `JWT_SECRET`, `JWT_EXPIRES_IN`, `JWT_REFRESH_SECRET`, `JWT_REFRESH_EXPIRES_IN`
- DB:
  - `DATABASE_URL`
- Email:
  - `RESEND_API_KEY`, `SENDER_EMAIL`
- Redis:
  - `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`
- Google OAuth:
  - `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`, `FRONTEND_GOOGLE_REDIRECT_URL`
- Media/Moderation:
  - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `MODAPI_SECRET_KEY`, `MODAPI_WEBHOOK_SECRET`

## How To Add A New Feature (Project-Compatible)
1. Create/extend a domain module under `src/<domain>` or `src/<domain>/features/<feature>`.
2. Add DTOs with class-validator decorators (prefer shared custom validators when possible).
3. Add service(s) for business use cases (`execute` convention for command flows).
4. Add repository methods for DB access, with optional `tx` support.
5. Apply guards (`JwtAuthGuard`, `JwtSessionGuard`) for protected endpoints.
6. Add feature-level rate limit constants + `RateLimitService.enforceRateLimit` where abuse risk exists.
7. Keep response compatible with global wrappers (return plain data, throw Nest exceptions).
8. Add tests (`*.spec.ts`) for controllers/services touched by behavior changes.

## Behavioral Constraints For Future AI Changes
- Do not place business logic directly in controllers.
- Do not query Prisma directly from controllers.
- Do not bypass repository abstractions for persistent entities.
- Do not return custom ad-hoc response envelopes from HTTP handlers.
- Do not introduce new error payload formats that conflict with global filter.
- Do not skip session revocation checks on authenticated flows.
- Prefer soft delete (`deletedAt`) if feature aligns with existing entity behavior.
- Preserve import style using `src/...` aliases.

## Known Inconsistencies (important for refactors)
- Error messages are mixed between machine tokens and human strings.
- Some modules are highly structured (features/submodules), others are flatter.
- WebSocket handlers return local `{ status: 'success' | 'error' }` objects (separate from HTTP interceptor contract).
- A few places contain commented future logic (example: media moderation branch), signaling pending evolution.

## Quality Bar For Any Future Contribution
- Compile under strict TypeScript without introducing unsafe patterns.
- Follow existing module/service/repository layering.
- Keep logs meaningful but avoid leaking sensitive payloads.
- Ensure rate-limited actions have explicit constants and key prefixes.
- Keep DTO validation explicit and reject unknown fields by default behavior.
- Maintain backward compatibility for current API/error shapes unless intentional versioned change.
