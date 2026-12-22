# Performance and Scalability Report

## Source observations

Checkout groups items by seller and recomputes catalog prices server-side. `create_intent_reservations` serializes retries with a per-user idempotency row and uses row locks/conditional stock updates to reserve inventory transactionally. This is a useful concurrency design in the checked-in SQL, but deployed equivalence and execution performance are unknown. Rate limiting uses Redis when configured and an instance-local Map fallback otherwise.

## Capacity target

10,000 orders/month averages roughly 0.004 orders/second over a 30-day month; peak traffic, browse traffic and webhook bursts matter more than that average. No load, concurrency, query, image, SSR, restore or latency tests were run. No measured capacity claim is made.

## Next measurements

- Stage representative catalog, auth and checkout traffic; measure p50/p95/p99 response time, errors, DB CPU/connections, query plans and storage/network use.
- Race test checkout with same and competing inventory, idempotency retries, cancellation and payment event retries against a disposable database matching deployed schema.
- Confirm indexes for actual filtering/join/order patterns, connection pooling/runtime compatibility, webhook retry/backlog behavior and image cache performance.
- Set peak traffic and checkout latency/error SLOs with the business; scale Supabase/Vercel only from observed bottlenecks and verified plan limits.

**Status:** Architecture hints exist; capacity remains unmeasured. Do not infer production capacity from monthly average orders.
