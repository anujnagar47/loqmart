# Security Changelog

## 2026-12-24 — Approved JBS production import

- Applied the JBS support schema and seller-price column-privilege migrations to the verified production Supabase project.
- Copied seller prices into admin-only private tables and nulled the duplicate seller-price values in product/variant rows to keep older wildcard API responses safe; customer-facing prices were preserved.
- Imported 188 pending/unpublished JBS products and 207 variants; stored 204 product and 20 store images. All 224 public image URLs passed HEAD checks.
- Preserved seller/customer pack prices exactly and left checkout tax behavior unchanged. Anonymous/authenticated direct Supabase roles cannot select the seller-price columns; anonymous users cannot read import-private metadata or pending JBS rows.
- Added repeatable dry-run, apply, and verification scripts. The apply script writes a local backup before it changes data.
- Kept extracted pack and backups untracked under ignored `tmp/`.
- Local UI/API changes are not deployed to Vercel. Products remain unpublished pending admin review; GST label/tax mismatch remains a pre-launch blocker.

## 2026-12-19 — Initial repository audit

- Recorded baseline commit `a3b452162682755ae6ad8c741dd326986c1d503f`, branch `codex/edits`.
- Added the security audit, implementation plan, readiness, payment, seller, admin, infrastructure, incident, performance, test, and launch documents.
- No application code, business logic, environment values, database, deployment, DNS, or payment settings changed.
- No tests were run. Installed Next.js documentation is unavailable because `node_modules/next/dist/docs/` is absent.
- Business behavior affected: none. Remaining high risks are documented in `SECURITY_AUDIT_REPORT.md`.
