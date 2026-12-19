# Security Test Report

## Scope

Repository audit only. No tests, build, lint, typecheck, dependency scan, secret scan, live RLS probe, penetration test, payment simulation, load test or restoration drill was run. Installed Next.js docs are absent. Do not treat this report as passing test evidence.

## Existing test setup

`package.json` defines `vitest run`, `eslint`, and `next build`; `vitest.config.ts` configures Node tests and `__tests__/api-auth-request-otp.test.ts` is present. No CI workflow was found in the inspected repository file list.

## Required regression coverage

- Customer address/order ownership and cross-customer IDOR; seller ownership, unapproved seller writes and cross-seller access.
- Admin role escalation and sub-admin scope on every endpoint; generic admin PATCH cannot assert payment success.
- Checkout price/commission tampering, duplicate idempotency key, concurrent stock depletion and cancellation.
- Razorpay invalid signatures, wrong provider order ID, wrong amount/currency, forged redirect, duplicate/out-of-order events and partial-failure retry.
- Webhook replay/authentication, oversized/malformed payload; upload MIME/signature/size/path and KYC authorization.
- SQL injection/XSS input handling, rate limit distribution, session invalidation and production-safe errors/logs.
- Live-policy tests for each RLS command and storage operation, plus backup restoration and target load profile.

Run existing checks and targeted tests only in a configured environment with nonproduction credentials; record command and output before launch. Independent penetration testing remains required.
