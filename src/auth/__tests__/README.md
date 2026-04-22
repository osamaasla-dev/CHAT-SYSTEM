# Auth E2E Tests

Authentication tests covering signup, login + MFA, token refresh/rotation,
session revocation, and rate-limiting protections.

This folder contains end-to-end tests for the authentication system.

Tests run against a real NestJS application instance using Fastify,
Prisma, and mocked external services (Mail, Redis).

## signup.e2e-spec.ts
Tests the signup flow.

Covered scenarios:
- Successful signup with normalized name/email
- Verification email is sent
- User created as `PENDING` with verification token + expiry
- Password is hashed (not stored in plain text)
- Rejects duplicate email
- Rejects invalid input payloads
- Rate limiting on signup

---

## login.e2e-spec.ts
Tests the complete login flow including MFA.

Covered scenarios:
- Login with valid credentials triggers MFA
- Temporary session cookie (`temp_session_id`) is set with security attributes
- MFA challenge issues cookie (`mfa_token`) with security attributes
- MFA verification succeeds and allows token introspection
- Logout invalidates access token (introspection fails)
- Rejects unknown user (401/404)
- Rejects invalid password (400/401)
- Rejects MFA verify without login (400/403)
- Rejects invalid MFA code
- Rejects expired MFA challenge
- Rate limiting on login
- Rate limiting on MFA verification

---

## refresh-token.e2e-spec.ts
Tests the refresh token mechanism.

Covered scenarios:
- Successful token refresh
- Refresh token rotation (new access/refresh cookies issued)
- Access token works after refresh (introspection success)
- Missing refresh token is rejected
- Invalid refresh token is rejected
- Refresh after logout is rejected
- Refresh after session expiry is rejected
- Cookie attributes for access/refresh tokens
- Rate limiting on refresh

---

## logout.e2e-spec.ts
Tests logout from the current session.

Covered scenarios:
- Successful logout
- Session revocation in database
- Access/refresh cookies cleared
- Access token invalidation
- Refresh token invalidation
- Logout without authentication
- Protected endpoints rejected after logout
- Rate limiting on logout

---

## logout-all.e2e-spec.ts
Tests logout from all user sessions.

Covered scenarios:
- Revoking all sessions
- Invalidating all refresh tokens
- Invalidating access tokens
- Ensuring other users sessions are unaffected
- Rejecting unauthenticated requests
- Rate limiting protection
- Access/refresh cookies cleared

### Portfolio Notes
This test suite demonstrates:
- End-to-end authentication testing
- Security-focused validation (MFA, token rotation, session revocation)
- Rate limiting verification
- Clear and maintainable documentation
