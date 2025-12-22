# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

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

**Important**: Unless this is removed, Do NOT run `npx dizzle-kit generate` or `npx drizzle-kit push`. Instead adjust the schema so that a push can be made manually.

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

Forms are JSON-based with a modular component structure (see `FORM_CREATOR_ARCHITECTURE.md` for detailed architecture):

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

## Development Philosophy

### Pragmatism Over Elaboration
- **Minimize API surface**: Return only what's necessary; avoid fetching data you won't use
- **Direct state updates**: Update local state immediately rather than reloading entire datasets
- **Simple dialogs**: Keep confirmation dialogs minimal and focused—form preview and warnings add complexity without proportional value
- **Optimize for users**: Loading spinners and immediate feedback matter more than detailed metadata
- **One job per function**: Service functions should do one thing well (delete, create, fetch) without side effects

**Example**: For form deletion, verify ownership and delete—don't count submissions unless the user specifically needs to know.

## Code Style Guidelines

### UI/UX Patterns
- Use shadcn/ui components and Tailwind CSS best practices
- Use `AnimateText` component for staggered animations
- Make all layouts responsive using Tailwind
- Reference `hooks/useIsMobile.ts` for mobile detection (see usage in `components/ui/sidebar.ts`)

### Component Patterns
- Favor composition over inheritance
- Keep data-access logic in `lib/` or `app/api` - keep routes declarative
- Modular components in `components/forms/` and `components/admin/`
- Update local state directly after mutations instead of full page reloads when possible
- Use immutable array operations for state updates (`Array.filter()`, spread operators)

### Error Handling
- All API submissions return structured `success`/`error` payloads
- Follow patterns in `lib/api/response-helpers.ts` or `app/api/services/response-helpers.ts`
- Always reuse `lib/auth/require-user.ts` for auth guards instead of duplicating session logic
- Catch parse errors explicitly (e.g., `.catch(() => ({}))`  for optional JSON parsing)

### API Design
- Return minimal response bodies—only include data displayed to the user
- Avoid collecting unnecessary metadata (e.g., don't count submissions if you won't show the count)
- Use query parameters for simple GET/DELETE operations with IDs
- Verify resource ownership before any mutation (create, update, delete)

### Security Considerations
- Never bypass auth guards in protected routes
- Use `requireUserSession()` on every admin page
- Document encryption fields exist (`documents.encryption_key_id`, `encrypted_metadata`) but encryption is not yet implemented
- Future work includes adding `lib/encryption` for E2E encryption support

## Documentation Requirements

### Update CHANGELOG.md
Log notable updates as part of each PR:
- Feature additions or changes
- API endpoint changes
- Schema modifications
- Security-related changes

### Architecture Decision Records
Store ADRs in `docs/adr/` (create if missing) when making:
- Major dependency changes
- Architectural pattern shifts (route changes, server/client boundaries)
- New integration patterns (webhooks, job workers)
- Database schema changes (reference the Drizzle schema file)
- Follow template in `docs/adr/template.md`

### Update README.md
Keep `README.md` aligned with:
- Document-delivery focus
- Zero-trust/auth flows
- New subsystems or features

## Commit and PR Guidelines

**Commit Message Keywords**:
- Use `zero-trust guard` when changes affect auth/security
- Use `ENCRYPT` when changes relate to encryption features

**PR Description**:
- Highlight new documents, ADRs, or schemas touched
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
- **Form editing**: Currently only creation and deletion are supported
- **Automated CI/CD**: GitHub Actions for lint and build checks
