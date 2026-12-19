# Administrator Security Audit

## Existing protections

`src/lib/admin-auth.ts` calls Supabase `auth.getUser()`, reads the authoritative `users.role` with service role, supports `admin`/`sub_admin`, and provides a full-admin guard. Many `/api/admin/*` handlers use it. Admin UI protection through `src/proxy.ts` is only navigation gating; each API must enforce its own authorization. Admin roles are stored in the database, not trusted from request metadata in this helper.

## Findings

- **High:** `src/app/api/admin/orders/[orderId]/route.ts` PATCH permits admin/sub-admin to set payment status to paid/failed/refunded directly; no payment proof or local audit entry is evident.
- **Medium:** Generic status update allows status membership but not an explicit transition graph; scope check query errors are not explicitly handled. Add audit and transition validation only after confirming the operational workflow.
- Audit logging exists in several routes (`admin_logs`), but coverage is inconsistent; asynchronous `void` writes may fail silently. No evidence of tamper resistance, retention or alerting.
- MFA, session duration/invalidation, individual employee account practice, login throttling for admin, and offboarding revocation are deployment/process concerns not verified here.
- Sub-admin state scoping should be tested on every read/export/mutation; source includes route-specific scope logic.

**Status:** Server role lookup is a useful existing control. MFA and comprehensive privileged-action assurance are unverified; no roles or business permissions were changed.
