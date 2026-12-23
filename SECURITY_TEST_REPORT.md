# Security Test Report

## Scope

This records the initial repository-audit snapshot before the targeted JBS import checks below. At that point, no tests, build, lint, typecheck, dependency scan, secret scan, live RLS probe, penetration test, payment simulation, load test or restoration drill had been run. The JBS checks do not replace independent penetration testing or restoration/load testing.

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
# JBS production import verification (2026-12-24)

- Supabase verification: 188 products, 207 variants, all 188 pending; statuses 43 READY, 21 CONFIRM, 124 PRICE NEEDED.
- Price verification: all parent and variant prices match the pack; Krypton 8 ft is seller ₹115,000 / customer ₹126,500 and 9 ft is seller ₹135,000 / customer ₹148,500.
- Privacy verification: seller prices stored in admin-only private tables; public product/variant seller-price copies are null; anonymous roles cannot select seller-price columns; private metadata and pending product rows are not anonymously readable.
- Media verification: all 224 product/store image URLs returned successful HTTP HEAD responses.
- Repeatability: second import pass planned 0 creates and 188 updates.
- Automated tests: `npm test -- --reporter=dot` passed 11 tests; `npx tsc --noEmit` passed; focused ESLint on import scripts and touched APIs passed; `npm run build` passed.
- Full-repository lint remains failing on existing unrelated issues: 191 errors and 64 warnings. Focused lint on changed import/security files passed. Build static generation also logged Supabase DNS fetch failures, but finished successfully.
- No Vercel deployment or product publication was performed.
