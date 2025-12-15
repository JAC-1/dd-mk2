applyTo: "**"

# Project Guidelines

## Documentation Requirements

- Keep `README.md` aligned with the document-delivery focus; highlight zero-trust/auth flows and any new subsystems.
- Document feature changes or new endpoints in `docs/` when they impact architecture, onboarding, or security posture.
- Log notable updates in `CHANGELOG.md` as part of each release-oriented PR.

## Architecture Decision Records

Store ADRs in `docs/adr` (create the folder if it is missing) and cover:

- Any major dependency additions or removals (Supabase, Drizzle, encryption helpers).
- Architectural pattern shifts (e.g., moving a workflow to new app route, adding server/client boundaries, or introducing async streaming).
- New integration patterns (webhooks, job workers, third-party storage).
- Database schema changes; follow the template in `docs/adr/template.md` and reference the corresponding Drizzle schema file (`drizzle/schema.ts` or `app/db/schema.ts`).

## Code Style & Patterns

- API routes and helper clients should align with existing fetch/guard logic (`lib/api`, `app/api`, `hooks`).
- Favor composition over inheritance when building UI/components, especially in `components/admin` and `components/forms`.
- Keep data-access logic inside repository-like helpers under `lib/` or `app/api` so `app/` routes stay declarative.
- Follow the error handling approach in `lib/api/response-helpers.ts` and `components/forms`, ensuring all submissions return structured `success`/`error` payloads.
- For auth guards, reuse `lib/auth/require-user.ts` (or similar) instead of repeating session logic.

## UX/UI Style Guidelines

- Follow best practices when using shadcn, tailwind and theme switcher.
- Use the `AnimateText` component to stager animate in elements or use basic tailwind animations depending on the request
- Make all layouts responsive with tailwind. Also reference `hooks/useIsMobile.ts` and it's usage `components/ui/sidebar.ts`

## Testing Standards

## Commit Messages & PR Notes

- Mention `zero-trust guard` or `ENCRYPT` keywords when changes affect security or encryption.
- Highlight any new documents, ADRs, or schemas touched in the PR description.

## Agentic Coding Rules

- Do not run "lint" or "npm build" automatically

# Project Guidelines

## Documentation Requirements

- Keep `README.md` aligned with the document-delivery focus; highlight zero-trust/auth flows and any new subsystems.
- Document feature changes or new endpoints in `docs/` when they impact architecture, onboarding, or security posture.
- Log notable updates in `CHANGELOG.md` as part of each release-oriented PR.

## Architecture Decision Records

Store ADRs in `docs/adr` (create the folder if it is missing) and cover:

- Any major dependency additions or removals (Supabase, Drizzle, encryption helpers).
- Architectural pattern shifts (e.g., moving a workflow to new app route, adding server/client boundaries, or introducing async streaming).
- New integration patterns (webhooks, job workers, third-party storage).
- Database schema changes; follow the template in `docs/adr/template.md` and reference the corresponding Drizzle schema file (`drizzle/schema.ts` or `app/db/schema.ts`).
- Update `CHANGELOG.md` with a summary of the decision and its impact.

## Code Style & Patterns

- API routes and helper clients should align with existing fetch/guard logic (`lib/api`, `app/api`, `hooks`).
- Favor composition over inheritance when building UI/components, especially in `components/admin` and `components/forms`.
- Keep data-access logic inside repository-like helpers under `lib/` or `app/api` so `app/` routes stay declarative.
- Follow the error handling approach in `lib/api/response-helpers.ts` and `components/forms`, ensuring all submissions return structured `success`/`error` payloads.
- For auth guards, reuse `lib/auth/require-user.ts` (or similar) instead of repeating session logic.

## UX/UI Style Guidelines

- Follow best practices when using shadcn, tailwind and theme switcher.
- Use the `AnimateText` component to stager animate in elements or use basic tailwind animations depending on the request
- Make all layouts responsive with tailwind. Also reference `hooks/useIsMobile.ts` and it's usage `components/ui/sidebar.ts`

## Testing Standards

## Commit Messages & PR Notes

- Mention `zero-trust guard` or `ENCRYPT` keywords when changes affect security or encryption.
- Highlight any new documents, ADRs, or schemas touched in the PR description.

## Agentic Coding Rules

- Do not run "lint" or "npm build" automatically
