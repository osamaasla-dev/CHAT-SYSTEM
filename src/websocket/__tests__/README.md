# WebSocket E2E Tests

End-to-end tests covering authenticated socket connections, chat room
membership, typing events, and message event propagation.

This folder contains WebSocket tests for the chat gateway.

Tests run against a real NestJS application instance using Fastify,
Prisma, Socket.IO client, and mocked external services (Mail, Redis).

## websocket/ws-chat.connection.e2e-spec.ts
Socket authentication and lifecycle behavior.

Covered scenarios:
- Reject unauthenticated socket connections
- Connect with valid access token
- Reconnect after disconnect
- Forced disconnect on session revocation

---

## websocket/ws-chat.rooms.e2e-spec.ts
Room membership, typing, and edge cases.

Covered scenarios:
- Join/leave chat rooms and receive typing events
- Join same room twice
- Leave a room not joined
- Join non-existent chat (exception event)
- Join chat as non-participant (exception event)
- Typing without joining still broadcasts
- No typing broadcast after leave
- Disconnect while in rooms
- Race between join and typing

---

## websocket/ws-chat.events.e2e-spec.ts
Message/typing events and concurrency.

Covered scenarios:
- message:new delivered to sender and recipient
- No message:new for non-participants
- message:new delivered to multiple sockets for the same user
- Typing blocked for non-participants
- BLOCKED error propagation for typing
- Concurrent typing from multiple sockets

---

## websocket/ws-receipts.e2e-spec.ts
Delivery and seen receipt propagation.

Covered scenarios:
- Sync delivered receipts and broadcast updates to sender sockets
- No updates when there are no pending deliveries
- Seen receipts broadcast with blue ticks
- Gray ticks when read receipts are disabled
- No seen updates when there are no pending receipts
- Validation, non-participant, and blocked error propagation

---

## utils/ws-test-helpers.ts
Test harness utilities.

Covered utilities:
- Test context bootstrapping for Socket.IO + Nest
- Socket lifecycle helpers (connect, disconnect, events)
- Ack helpers and concurrent event collection

### Portfolio Notes
This test suite demonstrates:
- Real-time gateway authentication coverage
- Room membership and event isolation
- Concurrency behavior across multiple sockets
- Clean, reusable WebSocket testing utilities
