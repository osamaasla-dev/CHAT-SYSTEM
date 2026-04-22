# Chats E2E Tests

End-to-end tests covering private chats, chat list/search behavior,
clear/delete flows, and notification mute states.

This folder contains end-to-end tests for the chats module.

Tests run against a real NestJS application instance using Fastify,
Prisma, and mocked external services (Mail, Redis).

## chats.private.e2e-spec.ts
Private chat creation and validation.

Covered scenarios:
- Create private chat between two users
- Return existing chat instead of creating duplicates
- Reject creating chat with non-existent user
- Reject creating chat with self

---

## chats.list-search.e2e-spec.ts
Chat list, unread filter, and search behavior.

Covered scenarios:
- Chat list scoped to the user
- Ordered by last message activity
- Pagination and limit respected
- Unread filter returns only unread chats and empty when none exist
- Search chats by username and display name
- Search scoped to the user and respects pagination

---

## chats.clear-delete.e2e-spec.ts
Clear and delete chat flows.

Covered scenarios:
- Clear chat for current user only (chat remains)
- Clear chat rejected for non-participant
- Delete chat removes it for current user only
- Delete is idempotent for the same user
- Delete chat rejected for non-participant

---

## chats.mute.e2e-spec.ts
Mute and notification behavior.

Covered scenarios:
- Mute/unmute chat notifications
- Muted chats still receive messages but suppress notifications
- Mute rejected for non-participant

### Portfolio Notes
This test suite demonstrates:
- End-to-end chat flow validation
- Consistent pagination and ordering checks
- Authorization and edge-case coverage
- Clear and maintainable documentation
