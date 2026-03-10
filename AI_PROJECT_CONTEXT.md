# AI Project Context

## Purpose
This file is the source of truth for backend architecture, boundaries, realtime behavior, and feature contracts.
Use it before adding or changing any backend behavior.

## Current Backend Snapshot
- Stack: NestJS 11, Fastify, TypeScript (strict), Prisma, SQLite (`better-sqlite3`), Upstash Redis REST, Socket.IO.
- App style: modular monolith with domain modules.
- Runtime:
  - HTTP API on `:4000`
  - Socket gateway for realtime chat/presence/notifications.
- Global contracts:
  - Success: `{ status: "success", data }`
  - Error: `{ status: "error", statusCode, message }`

## Active Domain Modules
- `auth`, `sessions`, `users`, `profile`, `settings`, `media`, `contacts`, `blocks`, `presence`, `chats`, `messages`, `notifications`, `websocket`.

## Hard Architecture Rules
1. Controllers must stay thin.
- Parse input, call service, return data.
- No business logic in controllers.

2. Services orchestrate use-cases.
- Command style method name: `execute(...)`.
- Orchestration and transaction boundaries live here.

3. Repositories own database access.
- Do not query Prisma directly from controllers/services.
- Every table must be accessed through its owning module repository.
- Cross-module data access must go through exported module services.

4. Module boundaries are strict.
- If module A needs data from module B, A calls B service.
- No direct reach into another module's repository.

5. Transactions are required for multi-entity writes.
- Start transaction at orchestrating service.
- Pass `tx?: Prisma.TransactionClient` to called services/repositories.

6. Realtime emission order.
- Emit websocket events only after DB state is committed.

## Core Data Model Notes (Current)
- `Chat`, `ChatParticipant`, `Message`, `MessageReceipt`, `MessageReaction`, `Notification` are central to chat flows.
- Important fields/indexes now in use:
  - `Chat.lastMessageAt` + composite index for list sorting.
  - `ChatParticipant.unreadCount` for fast unread list filtering.
  - `Message.clientMessageId` for idempotent sends.
  - `PrivacySettings.readReceiptsVisibilityUpdatedAt` for receipt timeline decisions.
  - `Notification.actorId`, `chatId`, `messageId` for chat-linked notifications.

## Messages Module (Current Design)
`src/messages/services` is feature-grouped:
- `create-message/`
- `get-chat-messages/`
- `mark-messages-seen/`
- `sync-delivered-messages/`
- `reactions/`
- `shared/`

### Implemented Message Features
1. Text message create with idempotency
- Input supports `clientMessageId`.
- Duplicate/retry creates are resolved safely.

2. Message receipts
- Separate delivered and seen logic.
- Delivered sync for online users not viewing chat.
- Seen update when viewing chat.

3. Read receipt visibility
- Tick visibility is driven by privacy read-receipts behavior.
- Uses `readReceiptsVisibility` and `readReceiptsVisibilityUpdatedAt` timeline logic.

4. Soft delete message
- Message remains in timeline context.
- Deleted messages are returned with deleted state while sensitive content is not leaked.

5. Edit message
- Supported for text messages.
- `editedAt` is returned and displayed by frontend.

6. Reactions
- One reaction per user per message.
- Toggle same emoji => remove.
- Change emoji => update existing reaction.
- Reactions list supports pagination/filtering for details view.

7. Chat message pagination
- Cursor pagination (`limit`, `cursor`) with `meta.nextCursor`.
- Supports clear-chat visibility boundaries.

## Chats Module (Current Design)
`src/chats/services` is feature-grouped:
- `get-chats/`
- `get-private-chat/`
- `shared/`
- direct single-action services (`clear-chat`, `delete-chat`, `update-chat-notifications`).

### Implemented Chat Features
1. Private chat open/create flow.
2. Chats list endpoint (`GET /chats`)
- Cursor pagination.
- Search by `name` and `username`.
- Filters: `ALL`, `UNREAD`.
- Returns last message summary + unread count + other user card.

3. Chat-level operations
- Clear chat.
- Delete chat.
- Mute/unmute chat notifications (with optional mute-until behavior).

4. Unread performance
- Uses participant-level `unreadCount` updates on send/seen for scalable unread filtering.

## Notifications Module (Current Scope)
- Lightweight notification system focused on chat unread count and realtime signal.
- Exposed HTTP endpoint:
  - `GET /notifications/unread-count`

### Current behavior
1. On message creation, notification entries are created only for eligible recipients:
- not sender
- currently unread recipient path
- not muted chat target
- notification settings allow message notifications

2. Realtime events:
- `notification:new`
- `notification:unread-count`

3. Read synchronization:
- When messages are marked seen in a chat, matching unread message notifications are marked read.
- Updated unread count is emitted realtime.

## Websocket Module (Current Design)
### Chat gateway refactored to focused services
- `chat-gateway-lifecycle.service.ts`
- `chat-gateway-presence-room.service.ts`
- `chat-gateway-user-events.service.ts`
- `chat-gateway-message-events.service.ts`

### Socket features currently covered
- Session-aware connection lifecycle.
- User room join (`user:{id}`).
- Presence subscribe/unsubscribe.
- Chat join/leave view tracking.
- Typing events with block checks.
- Message seen and delivered sync events.
- Block/unblock user events.
- Realtime message and notification event broadcasting.

## Security and Guardrails
- Protected HTTP routes use `JwtAuthGuard` + `JwtSessionGuard`.
- Socket auth uses middleware + `WsSessionGuard`.
- Rate limiting is layered:
  - global throttler
  - feature-level Redis limits via `RateLimitService`.

## Error and Logging Conventions
- Log start/success/failure in use-case services.
- Throw domain-safe Nest exceptions with stable machine-readable messages where possible.
- Keep client response shape consistent with global filter/interceptor.

## Pagination Contract (Required)
- Request params: `limit`, `cursor`.
- Clamp limit to sane range (default 20, max 50 unless explicitly different).
- Response: `{ items, meta: { limit, nextCursor } }`.

## Performance Rules
1. Avoid N+1 query patterns in list endpoints.
2. Keep transaction scope small and write-focused.
3. Prefer selective fetch (`select`) over over-fetching relations.
4. Keep realtime payloads minimal and deterministic.

## Behavioral Constraints for Future Changes
- Do not bypass repositories with direct Prisma access in services.
- Do not bypass owning module services for cross-module table access.
- Do not emit realtime events before DB commit.
- Do not introduce alternate pagination envelopes.
- Do not break current websocket event names without coordinated frontend update.

## Quick Feature Checklist Before Merge
- Build/lint passes.
- Realtime sender/receiver states verified (new, delivered, seen, edited, deleted, reactions).
- Block/privacy edge cases verified.
- Cache-sensitive endpoints return stable, typed contracts.
