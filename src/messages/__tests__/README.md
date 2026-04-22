# Messages Tests

End-to-end and unit tests covering message sending, listing,
editing/deleting, reactions, receipts, and delivery sync logic.

This folder contains tests for the messages module.

E2E tests run against a real NestJS application instance using Fastify,
Prisma, and mocked external services (Mail, Redis).

## messages.send.e2e-spec.ts
Message creation, validation, authorization, blocking, and idempotency.

Covered scenarios:
- Send message and normalize content
- Minimal content message
- Chat order updated by latest message
- Reject empty content and invalid chatId formats
- Reject unauthenticated send
- Reject send when not a participant or chat missing
- Block logic for sender/receiver
- Idempotent send by clientMessageId
- Per-sender idempotency scoping
- Deleted chat behavior for sender/receiver

---

## messages.list.e2e-spec.ts
Message list, pagination, and unread logic.

Covered scenarios:
- Messages ordered by newest first and scoped to chat
- Pagination and cursor handling
- Invalid limit rejected and large limit capped
- Clear chat hides old messages for that user only
- Unread count increases for receiver only

---

## messages.edit-delete.e2e-spec.ts
Edit and delete flows.

Covered scenarios:
- Prevent editing by non-owner
- Edit within allowed window
- Reject edits after window expires
- Soft delete and verify deleted payload

---

## reactions.e2e-spec.ts
Message reactions.

Covered scenarios:
- Add/remove/change reactions
- Prevent duplicate emoji reactions
- Invalid emoji payloads rejected
- Reactions rejected for missing messages
- Reactions rejected when unauthenticated

---

## receipts.e2e-spec.ts
Mark messages as seen.

Covered scenarios:
- Mark pending messages as seen and clear unread count
- Idempotent markSeen calls
- Sender receipts are not created/updated
- Concurrent markSeen safety
- Empty chat returns zero updates
- Large batch marking
- Scoped to chat only
- Reject non-participants, blocked users, invalid chatId, unauthenticated

---

## sync-delivered.e2e-spec.ts
Delivered receipt sync.

Covered scenarios:
- Sync pending deliveries and update receipts
- Idempotent sync with no pending deliveries
- Ignore sender messages
- Ignore already seen messages
- Empty chat returns zero updates
- Concurrent sync safety
- Large batch deliveries
- Invalid userId rejected

---

## read-receipts-visibility.spec.ts
Unit tests for read-receipt visibility policy.

Covered scenarios:
- Read receipts enabled/disabled rules
- Timeline-based visibility cutoffs
- Sender/recipient policy gating

---

## message-idempotency.spec.ts
Unit tests for idempotent send resolution.

Covered scenarios:
- No existing message returns null
- Existing message without receipts throws
- Tick color/visibility based on policies and receipts

### Portfolio Notes
This test suite demonstrates:
- End-to-end message flow validation
- Receipt and delivery synchronization correctness
- Idempotency and concurrency safety
- Clear and maintainable documentation
