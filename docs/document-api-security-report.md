# Document API Security Report

**Date:** 2025-12-11
**Scope:** `app/api/documents/[id]/download`, `app/api/documents/[id]/view`, related auth helpers, and `components/forms/form-viewer`

## Reference Security Requirements (README.md)
- Every server-side route must call `requireUserSession` to verify the Supabase session and enforce an allowed-role list before rendering protected data.
- Client components must not assume persistent authentication; they should rely on guarded server parents.
- Document payloads are expected to move toward metadata-only storage, with a future encryption layer ensuring the server never handles plaintext.
- Admin-only flows should keep using the `admin` role stored in Supabase metadata until more granular scopes are introduced.

## Findings

### 1. `app/api/documents/[id]/download/route.ts`
**Strengths**
- Requires authentication via `authenticateUser()` and checks admin role through `isAdmin()` before querying Drizzle.
- Validates bucket existence and handles storage errors with a generic 500 response to avoid leaking specifics.
- Returns binary responses with explicit `Content-Type` and attachment filename headers.

**Gaps**
- Route does not invoke `requireUserSession` as mandated in README; it uses `authenticateUser`, which returns data instead of redirecting/halting on failure. This creates divergent guard semantics across the app.
- No ownership or program-level scoping: any authenticated admin can download any document ID, regardless of relationship to their cohort.
- The handler downloads plaintext blobs directly from Supabase; this contradicts the README’s roadmap for metadata-only storage once encryption lands.
- Logs include document IDs, bucket details, and filenames, which could leak sensitive context if logs are compromised.

**Recommendations**
1. Replace the manual `authenticateUser` + `isAdmin` checks with `requireUserSession(["admin"])` (or wrap it inside `authenticateUser`) to meet the published zero-trust requirement.
2. Add per-document authorization (e.g., ensure the document belongs to a program the admin manages) before retrieving storage metadata.
3. Plan for the upcoming encryption layer: instead of downloading plaintext, fetch encrypted blobs plus metadata and return only ciphertext or signed URLs that point to encrypted objects.
4. Remove or downgrade verbose logging in production, especially bucket listings and filenames.

### 2. `app/api/documents/[id]/view/route.ts`
**Strengths**
- Mirrors the download route’s authentication, role gating, metadata lookup, and bucket verification.
- Uses signed URLs to avoid proxying file bytes through the API response.

**Gaps**
- Shares the same guard divergence: no `requireUserSession` usage.
- Issues 1-hour signed URLs, which live beyond a single re-authorization cycle; if a token is intercepted, it grants access until expiry without additional checks.
- Still exposes plaintext blobs (signed URL points to unencrypted object) contrary to the encryption roadmap.

**Recommendations**
1. Align guard usage with `requireUserSession` or wrap it inside `authenticateUser`.
2. Shorten signed URL TTL and/or scope URLs to IP/user-specific contexts if possible; alternatively, proxy the content through a server handler that enforces re-authorization on every request.
3. Integrate encryption metadata when available so signed URLs reference encrypted blobs only.

### 3. Auth Helpers (`app/api/services/auth-service.ts`, `app/api/services/auth-guard.ts`, `lib/auth/require-user.ts`)
**Observations**
- `authenticateUser` returns a structured object but never enforces redirects/halts; callers must remember to check roles.
- `requireUserSession` (documented guard) performs redirects on missing/unauthorized sessions, but document routes do not use it.
- `isAdmin` is a thin helper that only checks `userRole === "admin"` and leaves room for expansion.

**Risks & Actions**
- Divergent guard paths can create inconsistent behavior (API routes returning JSON errors vs. server components redirecting). Consider consolidating around `requireUserSession` for SSR contexts and a parallel helper for API routes that returns standardized error responses but still enforces the same logic.
- Ensure metadata-based roles are normalized (e.g., case sensitivity, presence) before comparisons.

### 4. `components/forms/form-viewer/form-viewer.tsx`
**Strengths**
- Client-only presentation component; it receives fully-prepared `FormData` and performs no data fetching or auth assumptions, aligning with README guidance for client components.

**Risks**
- None noted within the component itself, assuming it is only rendered within guarded server routes.

## Overall Assessment
- **Guard Alignment:** Medium risk. The document API deviates from the advertised guard mechanism (`requireUserSession`). This should be reconciled before expanding access beyond admins.
- **Data Exposure:** High risk if encryption is required, as current routes handle plaintext blobs and issue long-lived signed URLs. Plan remediation alongside the upcoming `lib/encryption` work.
- **Authorization Scope:** Medium risk due to lack of per-resource authorization. Introduce ownership checks or scoping logic before supporting additional roles (e.g., students).

## Next Steps
1. Refactor document API routes to call `requireUserSession(["admin"])` (or a functionally equivalent guard) so documentation and implementation match.
2. Introduce fine-grained authorization checks tying documents to specific admins/programs.
3. Define interim controls for plaintext handling (e.g., shorter signed URLs, minimal logging) while designing the encryption layer.
4. Track the encryption initiative in `Future Work` and update this report once ciphertext storage is implemented.
