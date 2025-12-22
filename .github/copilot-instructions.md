applyTo: "**"

# Project Guidelines for Document Delivery Dashboard (dd-mk2)

## Project Overview

Document Delivery Dashboard (dd-mk2) is a Next.js 15 + Supabase application for managing sensitive document submissions with a zero-trust security model. The system supports admin-driven document workflows, form creation, student/program management, and is designed for future end-to-end encryption support.

## Development Commands

```bash
# Development
npm run dev          # Start Next.js dev server with Turbopack
npm install          # Install dependencies

# Production
npm run build        # Production build

# Code Quality
npm run lint         # Run ESLint
npm run lint -- --fix  # Auto-fix ESLint issues

# Database
npx drizzle-kit generate  # Generate new migrations from schema changes
npx drizzle-kit push      # Push schema changes to database
```

**Important**: Do NOT run `npm run lint` or `npm run build` automatically during development unless explicitly requested by the user.

**Important**: Unless this is removed, Do NOT run `npx drizzle-kit generate` or `npx drizzle-kit push`. Instead adjust the schema so that a push can be made manually.

## Architecture

### Core Stack
- **Next.js 15 App Router**: Server components with RSC architecture
- **Supabase**: Authentication and session management via cookies
- **Drizzle ORM**: Type-safe database operations with PostgreSQL
- **shadcn/ui + Radix UI**: Component library with Tailwind CSS styling
- **TypeScript**: Full type safety across the stack

### Zero-Trust Security Model

Every server-side route uses `requireUserSession()` from `lib/auth/require-user.ts` to:
1. Verify the Supabase session on each request
2. Check user role against allowed roles before rendering
3. Redirect to `/auth/login` if unauthorized

No client component should assume persistent authentication. The parent server component must successfully run the guard first.

### Database Schema (drizzle/schema.ts)

Key tables and their relationships:
- `admin`: Admin users with email and user_id
- `students`: Student records linked to programs and classes
- `programs`: Educational programs with dates and status
- `classes`: Class/cohort information
- `forms`: JSON-based dynamic forms created by admins
- `form_submissions`: Student submissions linked to forms
- `documents`: Encrypted document metadata with blob storage paths
- `user_roles`: Role assignments (student, teacher, admin, parent)

The schema lives at `drizzle/schema.ts` (not `app/db/schema.ts` despite what `drizzle.config.ts` says - this is a known discrepancy).

### Project Structure

```
app/
  admin-dashboard/        # Admin UI sections
    documents/            # Document viewer and management
    forms/                # Form management
    programs/             # Program CRUD
    students/             # Student management
    layout.tsx            # Enforces admin auth guard
  form-creator/           # Dynamic form builder UI
  auth/                   # Login/confirmation flows
  api/                    # API route handlers
    admin/                # Admin-specific operations
    forms/                # Form CRUD and submissions
      services/           # Business logic layer
    documents/            # Document upload/retrieval
    services/             # Shared services (auth, responses)

components/
  admin/                  # Admin dashboard components
    admin-dashboard/      # Sidebar, navigation, dialogs
  forms/                  # Form builder/viewer components
    form-creator/         # Modular form creator components
  ui/                     # Generic UI primitives (shadcn-based)

lib/
  auth/                   # Auth guards and helpers
    require-user.ts       # Central auth guard
    provision-student.ts  # Student provisioning
    role-home.ts          # Role-based redirect logic
  supabase/               # Supabase client factories
    server.ts             # Server-side client
    client.ts             # Client-side client
    middleware.ts         # Session refresh middleware
  api/                    # Client-side API wrappers
    forms.ts, students.ts, programs.ts, documents.ts

types/
  form.ts                 # Form type definitions
  document.ts             # Document type definitions

drizzle/
  schema.ts               # Database schema (source of truth)
  relations.ts            # Table relationships
```

### Form System Architecture

Forms are JSON-based with a modular component structure:

**Form Structure**:
- Forms have metadata (title, description, type)
- Forms contain sections
- Sections contain fields
- Fields have types: `shortanswer`, `longanswer`, `checkbox`, `file`
- All stored as JSONB in `forms.form_data`

**Components** (in `components/forms/form-creator/`):
- `form-creator.tsx`: Main orchestrator
- `metadata-editor.tsx`: Form title/description/type
- `section-editor.tsx`: Section management
- `field-editor.tsx`: Field configuration
- `json-preview.tsx`: Live JSON preview

### API Patterns

All API routes follow consistent patterns:

1. **Authentication**: Call `authenticateUser()` from service layer
2. **Validation**: Validate request body structure
3. **Business Logic**: Delegate to service functions
4. **Response Format**: Use helpers from `lib/api/response-helpers.ts` or `app/api/services/response-helpers.ts`:
   ```typescript
   { success: true, data: {...} }
   { success: false, error: "message" }
   ```

### Authentication Flow

1. Middleware (`middleware.ts`) calls `updateSession()` to refresh Supabase session on every request
2. Protected pages call `requireUserSession(['admin'])` in server components
3. Admin users are identified by `user_metadata.role === 'admin'` in Supabase auth
4. The `admin` table stores admin records by email and user_id

## Code Style & Patterns

### UI/UX Style Guidelines

- Follow best practices when using shadcn, tailwind and theme switcher
- Use the `AnimateText` component to stagger animate in elements or use basic tailwind animations depending on the request
- Make all layouts responsive with tailwind. Also reference `hooks/useIsMobile.ts` and its usage in `components/ui/sidebar.ts`

### Component Patterns

- Favor composition over inheritance when building UI/components, especially in `components/admin` and `components/forms`
- Keep data-access logic inside repository-like helpers under `lib/` or `app/api` so `app/` routes stay declarative
- Modular components in `components/forms/` and `components/admin/`

### Error Handling

- All API submissions return structured `success`/`error` payloads
- Follow patterns in `lib/api/response-helpers.ts` and `app/api/services/response-helpers.ts`
- Always reuse `lib/auth/require-user.ts` for auth guards instead of duplicating session logic

### Security Considerations

- Never bypass auth guards in protected routes
- Use `requireUserSession()` on every admin page
- Document encryption fields exist (`documents.encryption_key_id`, `encrypted_metadata`) but encryption is not yet implemented
- Future work includes adding `lib/encryption` for E2E encryption support

## Documentation Requirements

- Keep `README.md` aligned with the document-delivery focus; highlight zero-trust/auth flows and any new subsystems
- Document feature changes or new endpoints in `docs/` when they impact architecture, onboarding, or security posture
- Log notable updates in `CHANGELOG.md` as part of each release-oriented PR:
  - Feature additions or changes
  - API endpoint changes
  - Schema modifications
  - Security-related changes

## Architecture Decision Records

Store ADRs in `docs/adr` (create the folder if it is missing) and cover:

- Any major dependency additions or removals (Supabase, Drizzle, encryption helpers)
- Architectural pattern shifts (e.g., moving a workflow to new app route, adding server/client boundaries, or introducing async streaming)
- New integration patterns (webhooks, job workers, third-party storage)
- Database schema changes; follow the template in `docs/adr/template.md` and reference the corresponding Drizzle schema file (`drizzle/schema.ts`)
- Update `CHANGELOG.md` with a summary of the decision and its impact

## Commit Messages & PR Notes

- Use `zero-trust guard` keyword when changes affect auth/security
- Use `ENCRYPT` keyword when changes relate to encryption features
- Mention any new documents, ADRs, or schemas touched in the PR description
- Explain security implications if relevant

## Environment Variables

Required in `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=<your-supabase-url>
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<publishable-key>
DATABASE_URL=<postgres-connection-string>
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>  # Only for elevated server operations
```

## Future Work

The following features are planned but not yet implemented:
- **Document encryption**: `lib/encryption` module for client-side E2E encryption
- **Submission viewer**: Dedicated admin view for inspecting encrypted submissions
- **Form editing/deletion**: Currently only creation is supported
- **Automated CI/CD**: GitHub Actions for lint and build checks

## Agentic Coding Rules

- Do not run "lint" or "npm build" automatically during development unless explicitly requested
- Refer to `CLAUDE.md` for comprehensive project guidance when working with this codebase
