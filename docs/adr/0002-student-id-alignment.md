# ADR 0002: Student ID Alignment and RLS Hardening

- **Date:** 2025-12-24
- **Status:** Accepted
- **Owners:** Platform / API
- **Related:** Zero-trust guard, document delivery flows

## Context
- The canonical schema (`drizzle/schema.ts`) moved student identity from `user_id` to `student_id` (auth UID). The runtime Drizzle schema (`app/db/schema.ts`) and several API/page queries were still using `userId`, causing type drift and potential runtime errors.
- RLS policies for `students`, `documents`, and `form_submissions` did not consistently scope access by `student_id`, risking cross-student visibility.
- Provisioning logic wrote the Supabase auth user ID into `students.userId`, further diverging from the intended `student_id` contract.

## Decision
1. **Schema alignment**
   - Update runtime Drizzle schema to define `students.studentId` (non-null), with indexes/uniques renamed accordingly.
   - Provisioning writes the Supabase auth user ID into `students.studentId`.
2. **Query alignment**
   - All student lookups in API routes and dashboard pages use `students.studentId` (auth UID) instead of `students.userId`.
3. **RLS hardening**
   - `students`: self-view policy compares `students.student_id = auth.uid()`.
   - `documents`: student insert/select constrained to documents whose `student_id` maps to a student whose `student_id = auth.uid()`; admin policies remain permissive for management.
   - `form_submissions`: student select/insert constrained the same way; admin policies unchanged.
4. **Zero-trust posture**
   - Keep admin policies permissive for management, but all student-facing policies are constrained by `student_id` ownership.

## Alternatives considered
- **Keep `user_id` alias in app code**: Rejected; preserves drift and increases risk of mismatched types and policies.
- **Rely on application-layer checks only**: Rejected; RLS must enforce data-plane isolation regardless of app correctness.

## Consequences
- **Positive**
  - Single source of truth for student identity (`student_id`) across schema and code.
  - RLS now enforces student ownership for documents and submissions, restoring zero-trust guarantees.
  - Provisioning and role binding remain compatible; `user_roles` unchanged.
- **Risks / Follow-ups**
  - Ensure migrations are applied to production before deploying code changes.
  - Re-run minimal type checks after updating generated Drizzle types (no full build mandated).
  - Verify any downstream ETL or reporting that referenced `students.user_id` is updated to `student_id`.

## Affected files (for this change set)
- `app/db/schema.ts`
- `drizzle/schema.ts`
- `app/api/documents/route.ts`
- `app/api/students/documents/route.ts`
- `app/dashboard/documents/page.tsx`
- `app/dashboard/page.tsx`
- `app/api/admin/students/services.ts`

## References
- Zero-trust guard and document delivery requirements in `README.md`.
- Architecture notes in `FORM_CREATOR_ARCHITECTURE.md`.