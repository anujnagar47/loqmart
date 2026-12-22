# Security Implementation Plan

This plan follows the read-only audit at commit `a3b4521`. No application changes or database migrations have been applied. Preserve current marketplace flows and commission/settlement decisions.

## A. Safe improvements implementable directly

- Sanitize security logs (OTP phone/code, provider payloads, database errors); replace dev OTP randomness with cryptographic randomness while preserving its development-only behavior.
- Add bounded request-body parsing and schema checks to webhook handlers once provider payload contracts are confirmed.
- Add focused regression tests for current protections and fail-closed behavior.
- Stage security headers only after inspecting current integrations; no blind CSP or HSTS rollout.

## B. Code changes preserving business behavior

- Prevent generic admin order PATCH from asserting payment success; retain fulfillment status updates. Define a reviewed audited reconciliation route only if operations require it.
- Harden Razorpay matching, amount/currency checks, event processing, error handling and idempotent side effects after product/account configuration and business semantics are confirmed.
- Verify seller approval on every seller write route and buyer ownership for each order/address operation; add missing checks without changing allowed operations.
- Verify safe redirect destinations and external URL handling; review public endpoints for input limits and abuse controls.
- Validate logistics webhook contract, authentication and event replay handling.

## C. Database migrations (not applied)

- Before any migration, obtain deployed schema/policy state, check duplicate payment/event records, identify affected tables, define backfill, expected locks, rollback and application compatibility, then obtain deployment approval.
- Likely candidate: durable unique provider event/payment identifiers and atomic payment state processing. Do not apply until duplicate data and current schema are known.
- Review RLS/grants for all tables and storage objects against live Supabase; generate only narrow corrections. Do not rely on `CREATE TABLE IF NOT EXISTS` scripts as migrations.

## D. External service configuration

- Configure shared rate limiting for production; verify Redis availability, credentials and monitoring.
- Supabase: verify private KYC bucket, signed URL access, Auth limits/MFA, backups, restore, resource/connection limits and actual plan.
- Vercel: verify deployment protection, environment separation, domains, headers, logs, build settings and preview access.
- Cloudflare is not evidenced as configured. If selected, document DNS record-by-record, Vercel verification, mail/payment callbacks, TLS, proxy scope and rollback before any change.
- Configure malware scanning only after selecting a service and approving cost/handling of KYC data.

## E. Company or legal approval

- Confirm financial override workflow, settlement model, refund/chargeback ownership, seller bank-change verification, employee roles/MFA and dual approval.
- Confirm privacy, retention, KYC processing, breach notification, CERT-In applicability and reporting ownership with counsel/security lead.
- No commission, seller eligibility or settlement changes are proposed.

## F. Wait for payment gateway activation

- Confirm exact Razorpay product, account ownership, order creation pathway, capture mode, webhook subscriptions/secrets, amount/currency semantics, settlement and refund/chargeback handling.
- Then run signed test events, forged success, mismatched amount/order, duplicate and out-of-order event tests and reconcile provider records.
- Until then, retain the currently displayed no-payment purchase request behavior; do not represent payment as active.

## Sequence and gates

1. Reconcile deployed Supabase schema, RLS, buckets and secrets.
2. Resolve the High payment-state authority issue before admin finance use.
3. Agree and implement webhook invariants, including migration and rollback if needed.
4. Validate seller/admin access and storage policies.
5. Stage headers, rate limits, monitoring and operational response.
6. Run automated checks, restore rehearsal, independent penetration test and workload tests before launch approval.
