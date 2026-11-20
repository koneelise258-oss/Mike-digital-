# Security Specification — Mike Digital CMS & Lead Capture

## 1. Data Invariants
1. `SiteConfig` (`/site_config/main`): Publicly readable (`get`) so visitors always see the published site, logo, and WhatsApp/email contact settings, but ONLY an authenticated, email-verified admin (`isAdmin()`) may create or update it, and only on document ID `main`. `logoDataUrl` must be empty or a valid `data:image/(png|jpeg|jpg|webp|svg+xml);` URI, `content` keys are strictly allowlisted (`hasOnly`), `updatedAt` must equal `request.time`, and `updatedBy` must equal `request.auth.uid`.
2. `LeadSubmission` (`/leads/{leadId}`): Any visitor may submit a lead (`create`) with valid bounded strings (`siteType` and `offer` up to 200 chars to support custom "Autre" descriptions), bounded `assets` array (`<= 8` string items), valid `channel` (`'admin' | 'whatsapp' | 'email'`), `status == 'new'`, `createdAt == request.time`, and `updatedAt == request.time`. Because leads contain PII (`name`, `contact`, `instagram`, `message`), `get`, `list`, `update`, and `delete` are strictly restricted to `isAdmin()` / `isPrimaryAdmin()`.
3. `AdminUser` (`/admins/{adminId}`): Readable and writable strictly by `isAdmin()` with valid email syntax so non-admins cannot enumerate admin emails or grant themselves admin privileges.
4. Catch-all rule denies all other paths and operations by default.

## 2. "Dirty Dozen" Adversarial Payloads
1. Unauthenticated write to `/site_config/main` -> `PERMISSION_DENIED`.
2. Authenticated non-admin user updating `/site_config/main` -> `PERMISSION_DENIED`.
3. Spoofed admin email with `email_verified: false` updating `/site_config/main` -> `PERMISSION_DENIED`.
4. Admin writing a ghost field `{ extraHack: true }` into `/site_config/main` -> `PERMISSION_DENIED` (`hasOnly` check).
5. Admin writing `/site_config/other_doc` -> `PERMISSION_DENIED` (`configId == 'main'`).
6. Visitor creating a lead with `status: 'contacted'` instead of `'new'` -> `PERMISSION_DENIED`.
7. Visitor creating a lead with invalid `channel: 'sms'` or forged `createdAt` not matching `request.time` -> `PERMISSION_DENIED`.
8. Visitor creating a lead with oversized `assets` (> 8 entries) or non-string `assets[0]` or ghost field -> `PERMISSION_DENIED`.
9. Unauthenticated or non-admin user calling `get` or `list` on `/leads` -> `PERMISSION_DENIED` (PII isolation).
10. Non-admin user creating `/admins/{selfUid}` to escalate privileges -> `PERMISSION_DENIED`.
11. Admin updating a lead with invalid `status` (e.g. `'hacked'`) or changing immutable `createdAt` or `ref` -> `PERMISSION_DENIED`.
12. Invalid path variable ID containing slashes or >128 chars on `/leads/{leadId}` -> `PERMISSION_DENIED` (`isValidId`).
