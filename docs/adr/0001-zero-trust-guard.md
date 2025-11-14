# ADR 0001: Zero-Trust Admin Guard

- **Status**: Approved

## Context

Admin routes and document submission flows surface sensitive user metadata. We depend on Supabase sessions for authentication, but repeated inline logic across layouts risk divergence and missed checks, contradicting the zero-trust goal.

## Decision

Introduce `lib/auth/require-user.ts` as a shared helper that instantiates a server-side Supabase client, fetches `auth.getUser`, and enforces allowed role metadata (e.g., `admin`). Every server component that renders protected UI calls this guard prior to rendering. Layouts, forms, and API routes now reference the same guard instead of duplicating session logic.

## Consequences

- All zero-trust enforcement lives in one place, aligning with the doc delivery goal.
- Future restricted areas (forms, programs, student dashboards) simply await the guard with the appropriate role list.
- The guard helps us document security decisions, which is now formalized in this ADR.
