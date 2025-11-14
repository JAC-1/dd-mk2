# Architecture Overview

This repository is a secure document delivery dashboard built on the Next.js App Router, Supabase Auth, and Drizzle ORM.

Key pillars:

- **Zero-trust server-rendered administration**: Layouts such as `app/admin-dashboard/layout.tsx` call `lib/auth/require-user.ts` every request to enforce Supabase sessions and role metadata before any sensitive UI renders.
- **Document submission workflow**: The `app/form-creator` area lets admins compose JSON-based forms, while `app/api/forms` handles persistence. Reusable components under `components/forms` keep the editor and viewer consistent.
- **Structured API handlers**: Route handlers in `app/api/admin/*` and `app/api/forms/submissions` funnel data through helpers in `lib/api`, keeping fetch/response formatting centralized.
- **Client invariants**: Shared hooks (e.g., `hooks/use-mobile.ts`) and UI primitives (`components/ui/*`) enforce consistent experiences across dashboards and article flows.

Use this document to orient when adding new modules or security-sensitive routes.
