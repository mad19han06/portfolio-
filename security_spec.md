# Portfolio Firestore Security Specification

## 1. Data Invariants
1. Public visitors can read portfolio content (`portfolio`, `skills`, `projects`, `education`, `certificates`) and get referenced `media/{mediaId}` assets in read-only mode (`media` listing is disabled).
2. Only the verified owner account (`madhansudha2009@gmail.com` with `email_verified == true`) can create, update, or delete any document, including `/media/{mediaId}`.
3. Every document ID must match `^[a-zA-Z0-9_-]+$` and be at most 128 characters.
4. Every string field is strictly bounded by `minLength` and `maxLength` matching `firebase-blueprint.json`.
5. Every document rejects unexpected or shadow keys via `hasOnly(...)` on create and `affectedKeys().hasOnly(...)` on update.

## 2. Dirty Dozen Attack Payloads (All Must Fail with `PERMISSION_DENIED`)
1. Unauthenticated visitor attempts `setDoc` on `/portfolio/profile`.
2. Signed-in non-owner Google user (`attacker@gmail.com`) attempts `create` on `/projects/p_evil`.
3. Signed-in user with `email: "madhansudha2009@gmail.com"` and `email_verified: false` attempts `update` on `/portfolio/profile`.
4. Unauthenticated user attempts `delete` on `/certificates/ibm-ai`.
5. Owner attempts `create` on `/projects/evil..path` with invalid ID characters.
6. Owner attempts `create` on `/projects/p1` with an extra shadow field `isAdmin: true`.
7. Owner attempts `create` on `/projects/p1` with `category: "award"` outside allowed enum `["completed", "concept"]`.
8. Owner attempts `update` on `/skills/uiux` with an oversized `items` array (> 25 items).
9. Owner attempts `create` on `/skills/s1` with an integer `items[0]: 123` instead of a string.
10. Owner attempts `update` on `/portfolio/profile` with `aboutText` exceeding 2500 characters.
11. Unauthenticated user attempts `list` on `/media` or writes an SVG/HTML payload (`data:image/svg+xml`) to `/media/m1`.
12. Owner attempts `update` on `/certificates/ibm-ai` omitting `isValidCertificateItem` or injecting unknown key `verifiedDate`.

