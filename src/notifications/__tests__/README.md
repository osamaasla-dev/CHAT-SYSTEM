# Notifications E2E Tests

End-to-end tests covering notification creation, unread counts,
read-sync behavior, and rate limiting.

This folder contains end-to-end tests for the notifications module.

Tests run against a real NestJS application instance using Fastify,
Prisma, and mocked external services (Mail, Redis).

## notifications.e2e-spec.ts
Unread count and message notification flows.

Covered scenarios:
- Unread notification count matches database count
- Message notification created for recipient only
- Muted recipients do not receive notifications
- Notifications marked as read after messages are seen
- Unauthenticated requests rejected
- Rate limiting enforced for unread-count endpoint

### Portfolio Notes
This test suite demonstrates:
- End-to-end notification flow validation
- Consistent data parity checks between API and database
- Read-sync behavior tied to message receipts
- Security and rate limiting coverage
