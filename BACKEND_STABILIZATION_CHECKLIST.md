# Backend Stabilization & Security Checklist

Date: 2026-03-09

## Objective
- [ ] Stabilize backend behavior with zero regressions.
- [ ] Harden security across every module and every service.
- [ ] Keep contracts stable while fixing correctness, consistency, and abuse risks.

## Step 1: Scope Freeze
- [x] Freeze non-essential refactors/moves/renames in backend.
- [x] Allow fixes only (runtime errors, regressions, security, data consistency, perf bottlenecks).
- [x] Keep API contracts stable unless change is strictly required and coordinated.

## Step 2: Baseline Gate (must pass before major edits)
- [x] `npm run lint`
- [x] `npm run build`
- [ ] `npm test` (or targeted suites if full suite unavailable)
- [x] `npx prisma validate`

### Step 2 Run Notes (2026-03-09)
- `npm run lint`: PASS
- `npm run build`: PASS
- `npx prisma validate`: PASS
- `npm test`: FAIL (`No tests found`) after excluding stale `.tmp-build` tests.
- `npm test -- --passWithNoTests`: PASS
- Action required:
  - Decide whether to restore backend unit tests (recommended) or keep no-tests mode temporarily.

### Progress Notes (2026-03-09)
- Blocks module hardening completed:
  - Added validated DTO for block/unblock target user id.
  - Made block creation idempotent (duplicate request no longer fails).
  - Made unblock idempotent (no-op when relation does not exist).
  - Normalized/validated target id before DB operations.
- Pagination consistency fix applied to cursor-based queries:
  - Added `skip: 1` with `cursor` in blocked users, contacts, and chat messages repositories to avoid duplicate first item between pages.
- Chats module hardening completed:
  - Added validated param DTOs for `chatId` and `otherUserId`.
  - Added defensive `chatId` normalization/validation in clear/delete/mute services.
  - Fixed mute logic to reject ambiguous payload (`mute=true` with no `muteUntil` and no `muteForever`) instead of silently unmuting.
  - Normalized user ids in private-chat creation/open flow before lookup and write.
- Messages module hardening (in progress):
  - Added validated param DTOs for `chatId` and `messageId` in messages controller.
  - Added defensive id normalization/validation in create/get/seen/edit/delete/reaction flows.
  - Fixed reactions flow to consistently use validated message id after normalization.
  - Optimized seen-receipt realtime updates by batching read-receipts policy fetch (removed per-sender N+1 lookups).
  - Added defensive user-id validation in delivered-sync flow.
- Notifications module reviewed:
  - Verified unread-count API + realtime emission flow is minimal and aligned with current scope.
  - Confirmed message-notification creation respects unread state, mute state, and user notification settings.
- Auth/session hardening (in progress):
  - Added validated session-id route DTO for revoke-session endpoint.
  - Added defensive session-id normalization/validation before revoke checks.
  - Made session revoke operations idempotent (no hard failure on already-revoked/missing target rows).
  - Added defensive user/session id normalization in session lifecycle/query services.
  - Removed verbose decoded-token payload logging from session-security flow.
- Auth hardening completed:
  - Removed insecure JWT fallback secret in strategy (fail-fast when config missing).
  - Added defensive normalization for login/signup/email/password/MFA and Google OAuth callback inputs.
  - Added validated query DTOs for email verification and Google callback query params.
  - Tightened OAuth/token logging to avoid leaking sensitive callback/state values.
  - Added strict token service config validation for access/refresh secrets and expirations.
- Users/settings/presence hardening completed:
  - Added defensive user/session id normalization in presence and user account/profile/search services.
  - Reduced noisy avatar-visibility logs and kept behavior deterministic.
  - Replaced direct Prisma transaction usage in profile avatar flows with `UsersRepository.withTransaction`.
  - Made settings bootstrap (`ensureSettingsForUser`) race-safe with `P2002` fallback reads.
  - Changed settings read services to self-heal by ensuring records exist instead of hard 404s for missing rows.
- Contacts hardening completed:
  - Added validated DTOs for create/delete contact inputs (body + params).
  - Fixed delete rate-limit key usage to use dedicated `contacts:delete` policy.
  - Made create/delete contact operations idempotent and normalized ids defensively.
  - Added explicit FK duplicate handling for contact creation (`P2002`/`P2003` mapping).
  - Removed avatar-visibility N+1 during contacts listing by resolving visibility in the same contact query payload.
- Websocket hardening completed:
  - Added defensive auth-context validation in chat user/message/presence event services.
  - Normalized socket payload ids (`userId`, `chatId`, `sessionId`) before processing.
  - Hardened ws auth middleware to reject empty/invalid token payload claims.
  - Forced disconnect for unauthorized websocket sessions and sanitized lifecycle error logs.
- Common service hardening completed:
  - Added validation guards for invalid/empty rate-limit configuration and normalized fallback keys.
  - Restricted frontend redirect protocol to `http/https` only and sanitized redirect status payload.
  - Sanitized redirect/rate-limit logs to avoid leaking raw internal error objects.
- Infrastructure/media/moderation hardening completed:
  - Hardened Redis key handling (normalized keys, non-empty enforcement, safer parse/log behavior).
  - Hardened Prisma bootstrap with explicit required `DATABASE_URL` validation and connect-on-init lifecycle.
  - Hardened mail service configuration/url validation and normalized recipient handling.
  - Added media upload abuse protection via rate limiting + strict file/mimetype validation.
  - Normalized media/avatar identifiers and tightened media delete/url generation safety checks.
  - Reduced moderation PII leakage in logs (removed raw text/url logging) and normalized moderation payloads.
  - Made logging persistence non-blocking so log DB failures never break business flows.
- Consistency + performance pass (Step 5) applied:
  - `clear-chat` and `delete-chat` now mark chat message notifications as read in the same DB transaction as unread reset.
  - Notification unread count realtime event now emits immediately after clear/delete when read state changes.
  - Realtime receipt emissions are coalesced by target/chat/ticks to reduce redundant socket fan-out.
  - Added indexes for heavy query shapes in chat list, message list, receipts sync, reactions list, and notifications read paths.

## Step 3: Regression Pass (Core Flows)
- [x] Auth/session lifecycle (login, refresh, logout, revoke, introspection)
- [x] Chats lifecycle (create/get/private/open/clear/delete/mute)
- [x] Messages lifecycle (create/get/seen/delivered/edit/delete/reactions)
- [x] Realtime socket flows (connect/auth/join/leave/typing/presence/forced disconnect)
- [x] Notification flows (unread count + realtime updates)
- [x] Block/unblock behavior (including mid-chat transitions)
- [x] Privacy visibility effects (presence/read-receipts/avatar/search)
- [x] Offline/idempotency compatibility (`clientMessageId` duplicate-safe behavior)

## Step 4: Security Maximum Hardening (Module-by-Module, Service-by-Service)

### 4.1 Security Protocol (apply to every service)
- [ ] AuthZ check exists and is explicit (ownership/membership/role as needed).
- [ ] Input is validated and normalized (DTO + strict guards + limits).
- [ ] No trust in client-side flags/IDs without server verification.
- [ ] Rate limit is present on abuse-prone endpoints/events.
- [ ] Multi-write operations use transactions.
- [ ] Idempotency exists where retries can occur (REST/socket/reconnect).
- [ ] Query returns minimal fields only (no sensitive over-fetching).
- [ ] Soft-delete and privacy/block constraints are enforced in queries.
- [ ] Error responses do not leak internals.
- [ ] Logs avoid secrets/PII and keep actionable context.
- [ ] Module boundaries are respected:
  - Access table data through owning module services/repositories only.
  - No cross-module Prisma table bypass.
- [ ] WebSocket handlers verify auth + payload and handle stale sessions safely.
- [ ] Abuse cases are covered (unauthorized, blocked, replay, stale cursor, race).
- [ ] Security test case (or documented manual proof) exists per critical path.

### 4.2 Security Tracking by Module
- [x] `auth`
- [x] `sessions`
- [x] `users`
- [x] `contacts`
- [x] `chats`
- [x] `messages`
- [x] `notifications`
- [x] `blocks`
- [x] `presence`
- [x] `settings`
- [x] `media`
- [x] `moderation`
- [x] `websocket`
- [x] `common`
- [x] `logging`
- [x] `redis`
- [x] `prisma`

### 4.3 Security Tracking by Service (must be checked one by one)
> Snapshot source: `src/**/services/*.service.ts` + module-level service files.
> Refresh command:
> `Get-ChildItem -Path .\src -Recurse -File -Filter *.service.ts | % { $_.FullName.Substring((Resolve-Path .\src).Path.Length + 1).Replace('\','/') } | Sort-Object`

- [x] `app.service.ts`
- [x] `auth/modules/account/services/account-logging.service.ts`
- [x] `auth/modules/account/services/login.service.ts`
- [x] `auth/modules/account/services/signup.service.ts`
- [x] `auth/modules/email/services/change-email.service.ts`
- [x] `auth/modules/email/services/email-logging.service.ts`
- [x] `auth/modules/email/services/verify-email.service.ts`
- [x] `auth/modules/mfa/services/create-mfa-challenge.service.ts`
- [x] `auth/modules/mfa/services/mfa-logging.service.ts`
- [x] `auth/modules/mfa/services/verify-mfa-challenge.service.ts`
- [x] `auth/modules/password/services/change-password.service.ts`
- [x] `auth/modules/password/services/password-logging.service.ts`
- [x] `auth/modules/password/services/request-reset-password.service.ts`
- [x] `auth/modules/password/services/reset-password.service.ts`
- [x] `auth/modules/session/services/introspect-token.service.ts`
- [x] `auth/modules/session/services/logout-all-devices.service.ts`
- [x] `auth/modules/session/services/logout.service.ts`
- [x] `auth/modules/session/services/refresh-tokens.service.ts`
- [x] `auth/modules/session/services/revoke-session.service.ts`
- [x] `auth/modules/session/services/session-logging.service.ts`
- [x] `auth/modules/token/services/access-token.service.ts`
- [x] `auth/modules/token/services/refresh-token.service.ts`
- [x] `auth/modules/token/services/token-manager.service.ts`
- [x] `auth/providers/google/google.service.ts`
- [x] `auth/providers/google/services/google-callback.service.ts`
- [x] `auth/providers/google/services/google-init.service.ts`
- [x] `auth/providers/google/services/google-logging.service.ts`
- [x] `auth/providers/google/services/google-oauth.service.ts`
- [x] `auth/providers/google/services/google-provider-record.service.ts`
- [x] `auth/providers/google/services/google-user-creation.service.ts`
- [x] `auth/providers/google/services/google-user-resolver.service.ts`
- [x] `auth/providers/google/services/google-user-status.service.ts`
- [x] `blocks/blocks.service.ts`
- [x] `blocks/services/create-block.service.ts`
- [x] `blocks/services/delete-block.service.ts`
- [x] `blocks/services/get-blocked-users-count.service.ts`
- [x] `blocks/services/get-blocked-users.service.ts`
- [x] `chats/services/clear-chat.service.ts`
- [x] `chats/services/delete-chat.service.ts`
- [x] `chats/services/get-chats/get-chats-collector.service.ts`
- [x] `chats/services/get-chats/get-chats-cursor-anchor.service.ts`
- [x] `chats/services/get-chats/get-chats-item-mapper.service.ts`
- [x] `chats/services/get-chats/get-chats-query-normalizer.service.ts`
- [x] `chats/services/get-chats/get-chats-response-builder.service.ts`
- [x] `chats/services/get-chats/get-chats.service.ts`
- [x] `chats/services/get-private-chat/get-private-chat.service.ts`
- [x] `chats/services/shared/chat-access.service.ts`
- [x] `chats/services/update-chat-notifications.service.ts`
- [x] `common/services/frontend-redirect.service.ts`
- [x] `common/services/rate-limit.service.ts`
- [x] `common/services/request-context.service.ts`
- [x] `contacts/services/create-contact.service.ts`
- [x] `contacts/services/delete-contact.service.ts`
- [x] `contacts/services/get-contacts.service.ts`
- [x] `logging/logging.service.ts`
- [x] `mail/mail.service.ts`
- [x] `media/services/avatar-media.service.ts`
- [x] `media/services/media-asset-delete.service.ts`
- [x] `media/services/media-delete.service.ts`
- [x] `media/services/media-upload.service.ts`
- [x] `media/services/media-url.service.ts`
- [x] `media/services/moderated-media-upload.service.ts`
- [x] `messages/services/create-message/create-message-block-validation.service.ts`
- [x] `messages/services/create-message/create-message-idempotency.service.ts`
- [x] `messages/services/create-message/create-message-presentation.service.ts`
- [x] `messages/services/create-message/create-message-receipts-builder.service.ts`
- [x] `messages/services/create-message/create-message-recipient-context.service.ts`
- [x] `messages/services/create-message/create-message-ticks.service.ts`
- [x] `messages/services/create-message/create-message-write.service.ts`
- [x] `messages/services/create-message/create-message.service.ts`
- [x] `messages/services/delete-message.service.ts`
- [x] `messages/services/edit-message.service.ts`
- [x] `messages/services/get-chat-messages/get-chat-messages-presentation.service.ts`
- [x] `messages/services/get-chat-messages/get-chat-messages.service.ts`
- [x] `messages/services/mark-messages-seen/mark-messages-seen-grouping.service.ts`
- [x] `messages/services/mark-messages-seen/mark-messages-seen-validation.service.ts`
- [x] `messages/services/mark-messages-seen/mark-messages-seen.service.ts`
- [x] `messages/services/reactions/get-message-reactions-presentation.service.ts`
- [x] `messages/services/reactions/get-message-reactions-validation.service.ts`
- [x] `messages/services/reactions/get-message-reactions.service.ts`
- [x] `messages/services/reactions/message-reaction-presentation.service.ts`
- [x] `messages/services/reactions/toggle-message-reaction-validation.service.ts`
- [x] `messages/services/reactions/toggle-message-reaction-write.service.ts`
- [x] `messages/services/reactions/toggle-message-reaction.service.ts`
- [x] `messages/services/shared/get-chat-list-message-summary.service.ts`
- [x] `messages/services/shared/message-realtime-events.service.ts`
- [x] `messages/services/shared/message-realtime-state.service.ts`
- [x] `messages/services/shared/message-receipt-realtime-update.service.ts`
- [x] `messages/services/shared/message-receipt-visibility.service.ts`
- [x] `messages/services/sync-delivered-messages/sync-delivered-grouping.service.ts`
- [x] `messages/services/sync-delivered-messages/sync-delivered-messages.service.ts`
- [x] `moderation/moderation.service.ts`
- [x] `moderation/services/image-moderation.service.ts`
- [x] `moderation/services/moderation-client.service.ts`
- [x] `moderation/services/text-moderation.service.ts`
- [x] `notifications/services/create-message-notifications.service.ts`
- [x] `notifications/services/get-notifications-unread-count.service.ts`
- [x] `notifications/services/notification-presentation.service.ts`
- [x] `notifications/services/notification-read-sync.service.ts`
- [x] `notifications/services/notification-realtime-events.service.ts`
- [x] `presence/services/session-presence.service.ts`
- [x] `presence/services/user-presence.service.ts`
- [x] `presence/services/user-state.service.ts`
- [x] `prisma/prisma.service.ts`
- [x] `redis/redis.service.ts`
- [x] `sessions/services/session-lifecycle.service.ts`
- [x] `sessions/services/session-logging.service.ts`
- [x] `sessions/services/session-query.service.ts`
- [x] `sessions/services/session-revocation.service.ts`
- [x] `sessions/services/session-security.service.ts`
- [x] `settings/features/notifications/notifications-settings.service.ts`
- [x] `settings/features/notifications/services/get-notifications-settings.service.ts`
- [x] `settings/features/notifications/services/update-notifications-settings.service.ts`
- [x] `settings/features/privacy/privacy.service.ts`
- [x] `settings/features/privacy/services/get-privacy-setting.service.ts`
- [x] `settings/features/privacy/services/update-privacy-settings.service.ts`
- [x] `users/features/account/services/cancel-delete-account.service.ts`
- [x] `users/features/account/services/deactivate-account.service.ts`
- [x] `users/features/account/services/delete-account.service.ts`
- [x] `users/features/account/services/reactivate-account.service.ts`
- [x] `users/features/credentials/user-auth-account.service.ts`
- [x] `users/features/credentials/user-auth-email.service.ts`
- [x] `users/features/credentials/user-auth-password.service.ts`
- [x] `users/features/profile/services/can-view-avatar-via-users-repo.service.ts`
- [x] `users/features/profile/services/change-profile-avatar.service.ts`
- [x] `users/features/profile/services/change-profile-name.service.ts`
- [x] `users/features/profile/services/delete-profile-avatar.service.ts`
- [x] `users/features/profile/services/get-my-profile.service.ts`
- [x] `users/features/search/services/search-user-by-username.service.ts`
- [x] `users/users.service.ts`
- [x] `websocket/chat/services/chat-gateway-lifecycle.service.ts`
- [x] `websocket/chat/services/chat-gateway-message-events.service.ts`
- [x] `websocket/chat/services/chat-gateway-presence-room.service.ts`
- [x] `websocket/chat/services/chat-gateway-user-events.service.ts`

## Step 5: Data Consistency & Performance
- [x] Verify unread counters and notification counts are consistent after all state transitions.
- [x] Verify pagination/cursor correctness under insert/delete/update races.
- [x] Review heavy queries and validate index usage with actual query shapes.
- [x] Remove N+1 behavior in list endpoints.
- [x] Validate websocket fan-out cost and avoid redundant emissions.

## Step 6: Final Verification Gate
- [x] `npm run lint`
- [x] `npm run build`
- [ ] `npm test` (or documented targeted suites)
- [x] Smoke test critical REST + websocket scenarios
- [ ] Final summary: fixed issues + residual risks + follow-up tasks

### Step 6 Run Notes (2026-03-10)
- `npm run lint`: PASS
- `npm run build`: PASS
- `npx prisma validate`: PASS
- `npm run test -- --passWithNoTests`: PASS
- REST smoke (against running app on `:4000`):
  - `GET /`: `200` (`{"status":"success","data":"Hello world"}`)
  - `GET /notifications/unread-count` without auth: `401`
  - `GET /chats` without auth: `401`
  - `POST /auth/login` invalid payload: `400`
  - `POST /auth/token/introspect` without cookies: `401`
- Websocket auth smoke (Socket.IO polling handshake):
  - anonymous namespace connect returns `44{"message":"UNAUTHORIZED"}` (guard path works).
- Remaining for full Step 6 closure:
  - full `npm test` once test suites are restored.

### Step 6 Run Notes (2026-03-10, extended)
- Executed authenticated regression smoke script:
  - command: `$env:BACKEND_URL='http://127.0.0.1:4000'; node scripts/run-step3-smoke.cjs`
  - result: PASS
  - covered:
    - auth/session: login + MFA challenge/verify, introspect, refresh, session revoke, logout, logout all
    - chats: private chat open, list, mute/unmute, clear, delete
    - messages: create, idempotent replay (`clientMessageId`), get, seen/sync-delivered socket acks, edit, reactions add/remove, soft delete projection
    - websocket: authenticated connect, presence subscribe/privacy-hidden rejection, join/leave, typing realtime, forced-disconnect behavior verification
    - privacy/read-receipts effect: double gray ticks when recipient disables read receipts

## Current Focus
- Unit tests are deferred intentionally until feature stabilization is complete.
- Next execution step: close Step 6 final summary and restore/author test suites so `npm test` can become a real gate again.
- Next execution step: execute Step 3 authenticated regression scenarios (auth/chats/messages/privacy/idempotency), then close Step 6 with final summary.
