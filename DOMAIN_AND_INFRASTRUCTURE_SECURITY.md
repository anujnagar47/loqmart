# Domain and Infrastructure Security

## Repository evidence

Next.js config defines `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, and a limited `Permissions-Policy`. No CSP or HSTS is configured. The project has Vercel references and `.vercel` is ignored, but no deployment configuration, domain/DNS records, Cloudflare configuration, or CI workflow was available for verification.

## Required review

- Inventory inline scripts, analytics, image origins, Supabase, auth and any future hosted payment checkout. Stage CSP in report-only before enforcement; test checkout/auth/media.
- Enable HSTS only after all relevant hostnames support HTTPS and domain ownership is confirmed.
- In Vercel, inspect production/preview environment separation, deployment protection, domain ownership, logs, build settings and access to previews.
- Cloudflare is not confirmed. If selected: export current DNS; document every record including MX/TXT/SPF/DKIM/DMARC, Vercel verification and callbacks; configure proxy only on compatible web records; verify TLS and origin behavior; test all callbacks; retain a record-by-record rollback. Do not change nameservers or DNS automatically.
- Verify domain auto-renewal/registrar lock, SPF, DKIM and DMARC with the domain owner.

Cloudflare feature availability and plan limits require current account/product verification before recommendation. No live domain was identifiable with confidence from repository code; no DNS was changed.
