# Seller Security Audit

## Existing controls observed

- Seller approval is represented in `sellers.approval_status`; upload handler checks approved status for product-image uploads.
- Admin approval endpoints use `requireAdmin()` and server-side service role; seller dashboard API is under `src/app/api/seller/dashboard/route.ts`.
- Uploads authenticate user, restrict purpose/MIME/size, inspect basic file signatures, randomize names and reject admin use of applicant KYC upload.
- Storage SQL scripts include seller ownership paths and a private `seller-documents` intent; admin seller API creates a 15-minute signed document URL.

## Risks and verification

- **Medium:** Live bucket privacy/policies are unavailable; service-role uploads bypass RLS. Verify private KYC bucket and object access in deployed Supabase.
- **Medium:** Signature checks are basic and do not detect polyglot/malware files or enforce decoded image dimensions. Add scanning only with approved service and cost/data handling review.
- The complete seller route set must be audited endpoint-by-endpoint for server-side ownership and approval enforcement, including variant routes and direct Supabase table policies. Repository search alone cannot prove the full access matrix.
- Bank account fields exist in `supabase/schema.sql`; no reliable verification/change workflow or audit evidence established. Restrict changes and log them after company workflow approval.
- Signed KYC preview in `src/app/api/admin/sellers/[sellerId]/route.ts` is time-limited (15 minutes); applicant access behavior and deployed bucket rules remain to test.

**Status:** Manual approval flow exists in source; its enforcement across all deployed paths and storage is not verified. No workflow or schema changed.
