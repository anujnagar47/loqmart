# Production Launch Checklist

**Current disposition: NOT APPROVED.** Repository review found unresolved High payment-integrity issues and multiple controls that require live verification. This checklist is a gate, not proof of completion.

## Application and access

- [ ] Resolve admin direct payment-status mutation.
- [ ] Verify role checks, seller approval and ownership on every API/RPC and RLS policy.
- [ ] Verify MFA/session revocation and privileged account ownership.
- [ ] Configure shared production rate limits and alerting.
- [ ] Review error/log redaction, CSP and HSTS against actual integrations.

## Supabase and recovery

- [ ] Reconcile live schema, grants, RLS, functions, triggers, views and storage policies.
- [ ] Verify private KYC storage and test authorized/unauthorized downloads.
- [ ] Verify secret exposure and rotate only through approved plan if needed.
- [ ] Review current plan limits, backups and PITR; complete and evidence restore rehearsal.
- [ ] Confirm monitoring, retention and incident access controls.

## Payments and operations

- [ ] Confirm Razorpay product/account, payment order creation, settlement arrangement, refunds and chargebacks with finance.
- [ ] Match provider order ID, amount, currency and payment status server-side.
- [ ] Implement durable idempotent/atomic event processing and reconciliation.
- [ ] Test invalid, duplicated, mismatched, delayed and partial-failure webhook cases.
- [ ] Confirm seller payout and bank-change controls with company approval.

## Infrastructure, tests and people

- [ ] Verify Vercel production/preview settings and domain ownership; DNS/email records reviewed.
- [ ] If adopting Cloudflare, approve DNS plan, compatibility tests and rollback.
- [ ] Pass unit/integration/build/lint/typecheck, security scans, RLS tests and agreed load tests.
- [ ] Complete independent penetration test and remediate critical/high findings.
- [ ] Assign incident lead, CERT-In/legal decision maker and on-call contacts; complete tabletop.
- [ ] Obtain legal, finance and business approval for applicable obligations and capacity targets.
