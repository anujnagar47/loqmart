# Payment Security Audit

## Observed state

`src/app/checkout/page.tsx` explicitly says payment gateway is not connected and submits a purchase request with no payment taken. `src/app/api/checkout/route.ts` creates pending, inventory-reserved intent records using server-fetched product/variant prices and an idempotent database RPC. A Razorpay `payment.captured` / `payment.failed` handler exists at `src/app/api/orders/webhook/razorpay/route.ts`, verifies HMAC against `RAZORPAY_WEBHOOK_SECRET`, and updates orders and related side effects. No live Razorpay account, product, credentials, order-creation flow, webhook configuration or settlement setup was available for inspection.

## Findings

- **High:** Generic admin order PATCH can set `payment_status: paid` without provider confirmation (`src/app/api/admin/orders/[orderId]/route.ts`). Separate it from fulfillment changes and audit any approved reconciliation process.
- **High:** Webhook uses payment notes as lookup identifiers but does not visibly match `payment.order_id` to the server-stored Razorpay order ID or validate captured amount and currency against the authoritative expected amount.
- **High:** No durable event idempotency/unique payment constraint or atomic transaction is evident. Multiple database writes and fulfillment calls can partially succeed. Existing already-paid guard does not cover partial failures robustly.
- The webhook stores provider payload in `payments.metadata`; assess data minimization and retain only fields required for audit/reconciliation.
- No server-side Razorpay order creation is evidenced in checkout code. Current checkout UI says payments are off.

## Commercial model and launch gate

The repository contains seller payout/settlement tables and text describing T+7 NEFT/IMPS, while the stated intent mentions Razorpay and company commission. These code/text references do not establish the actual Razorpay product, merchant of record, receipt of funds, split settlement, seller payout, refunds or chargeback owner. Human finance review must reconcile the intended arrangement with the actual account configuration. No settlement structure is assumed or changed here.

Before enabling payments: confirm Razorpay product/account and settlement; create orders server-side; bind each provider order to an internal order; verify HMAC, provider order ID, amount, currency and status; process events idempotently/atomically; authorize refunds and cap cumulative refunds; retain auditable transaction references; reconcile provider statements to website records. Never treat redirect state as authoritative and never store card data.

**Status:** Payments not verified or launch-ready. No payment code or account settings were changed.
