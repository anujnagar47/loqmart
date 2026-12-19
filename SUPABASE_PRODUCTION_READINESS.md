# Supabase Production Readiness

## Repository evidence

The project uses Supabase SSR/browser clients with public URL/anon key, and server-side service-role access in `src/lib/supabase/admin.ts`. SQL defines marketplace tables and numerous RLS policy/setup scripts. Checkout inventory logic is implemented as SECURITY DEFINER RPCs with explicit execute restrictions in `supabase/checkout-inventory.sql`. Seller documents are stored through the service client; setup scripts describe storage policies.

## Not verified

Repository SQL is not proof of deployed state. Live RLS enablement and each SELECT/INSERT/UPDATE/DELETE policy, table grants, function owner/search_path/grants, trigger/view behavior, bucket privacy, Auth config, key exposure, backups, restore, PITR, resource limits and Free-plan status were not accessible. Do not state these controls are active until checked in Supabase.

## Before commercial launch

- Compare every live table and storage policy against user/customer, seller, order/payment, admin, and public-product access matrices.
- Confirm service role is server-only and absent from Git history, browser bundles, logs and exposed environment output; rotate if exposure is found under approved deployment procedure.
- Confirm seller KYC bucket is private, applicant/admin authorization is enforced, and signed URLs expire as intended.
- Verify least-privilege grants on SECURITY DEFINER functions and fixed `search_path`; test caller identity and ownership checks.
- Establish automated off-project backups/export and test restoration. Independently verify the current Free plan's backup/PITR, pause, storage, egress, database and connection limits in the account. Upgrade only after company approval.
- Monitor database size, query latency, connection saturation, storage and API usage; define alert thresholds and recovery owner.

**Status:** Not verified; not launch-approved. No Supabase connection was available and no migration was applied.
