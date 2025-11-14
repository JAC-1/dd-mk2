# Document Delivery Dashboard

A Next.js + Supabase-powered document submission workflow that emphasizes zero-trust authorization and lays the groundwork for future end-to-end encryption.

The goal is to give admins and form creators a focused UI for collecting sensitive documents, validating submissions, and ensuring every server-side render re-authorizes each user before revealing protected data.

## Table of Contents

- [Architecture](#architecture)
- [Local Setup](#local-setup)
- [Security & Zero Trust](#security--zero-trust)
- [Project Layout](#project-layout)
- [Scripts & Quality Gates](#scripts--quality-gates)
- [Future Work](#future-work)

## Architecture

- **Next.js 15 App Router** delivers the admin dashboard, form creator, and protected document flows as server components. Layouts call helper guards before composing shared UI (see `app/admin-dashboard/layout.tsx`).
- **Supabase Auth + Drizzle ORM** manage sessions and persistence. We use `lib/supabase/server.ts` to build a fresh client per request and `lib/auth/require-user.ts` to enforce role-based access on every page.
- **Document workflow** is centered in `app/forms`, `app/admin-dashboard`, and `components/forms`. Forms define sections/fields, admins can create programs, students, and classes, and submissions flow through API route handlers under `app/api/forms/submissions`.
- **Shared UI primitives** (`components/ui` alongside shadcn-inspired atoms) keep layout, dialog, and form controls consistent across the app.

## Local Setup

1. **Clone and install**

```bash
git clone git@github.com:justin/your-repo.git
cd dd-client-mk2
npm install
```

2. **Environment variables** (`.env.local`)

```env
NEXT_PUBLIC_SUPABASE_URL=<your-supabase-url>
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<your-publishable-key>
DATABASE_URL=<your-postgres-connection>
SUPABASE_SERVICE_ROLE_KEY=<service-role-key-if-needed>
```

- The Supabase service key is only required for server-side scripts that need elevated privileges (be cautious about where this travels).
- `DATABASE_URL` powers the Drizzle migrations and read operations that are executed server-side.

3. **Run the app**

```bash
npm run dev
```

Navigate to [http://localhost:3000](http://localhost:3000) and authenticate via the Supabase login flow.

4. **Prepare the database / migrations** (optional)

- If you add tables, use `drizzle-kit generate` to refresh the schema and adjust `drizzle/relations.ts` accordingly.

## Security & Zero Trust

- Every server-side route calls `requireUserSession` to verify the Supabase session and confirm the user’s role matches the allowed list before rendering.
- No client component assumes persistent authentication; they rely on the parent server component successfully running the guard first.
- The plan for end-to-end encryption introduces metadata-only documents, meaning the server never stores plaintext payloads—only encrypted blobs and the keys needed to fetch them. Keep watch for the future `lib/encryption` layer that will own key rotations, encryption metadata, and the submission validation pipeline.
- All admin users are scoped to the `admin` role inside Supabase metadata, so the same guard can be reused for future restricted sections (forms, programs, students, submissions).

## Project Layout

```
app/
  admin-dashboard/    # Dashboard sections (classes, forms, programs, students)
  form-creator/       # UI for building schematic form definitions
  auth/               # Confirmation/login flows
  api/                # Route handlers for admin/forms, submissions, programs, students
components/
  forms/              # Reusable form builder/viewer components
  admin/              # Navigation, dialogs, and cards for the dashboard
  ui/                 # Generic UI primitives (sidebar, buttons, dialogs)
lib/
  auth/               # Shared guards (require-user)
  supabase/           # Server Supabase client & helpers
  api/                # Fetch wrappers (future)
hooks/                # Client hooks (e.g., use-mobile)
drizzle/              # Schema + relations tracked with drizzle-kit
types/                # Shared types for forms/submissions
```

## Scripts & Quality Gates

```bash
npm run dev    # Start the development server (Turbopack)
npm run build  # Run Next.js production build
npm run lint   # ESLint across your workspace
```

You can add `npm run lint -- --fix` for auto-fixable problems, but avoid committing `.next` or generated JS files to version control—they should stay out of ESLint check paths via `.eslintignore`.

## Future Work

- **Document encryption**: Add `lib/encryption` to manage metadata, keys, and the eventual client-side encryption helpers so submissions never reach the server in plaintext.
- **Submission viewer**: Build a dedicated admin view under `app/admin-dashboard/forms` or `/documents` where each encrypted submission can be inspected after fetching the key.
- **Automation**: Create GitHub Actions that run `npm run lint` and `npm run build`, ensuring every push keeps the zero-trust guarantee intact.
- **Developer onboarding**: Update this README with architecture diagrams or a short explainer video once the encryption layer is done.
<a href="https://demo-nextjs-with-supabase.vercel.app/">
<img alt="Next.js and Supabase Starter Kit - the fastest way to build apps with Next.js and Supabase" src="https://demo-nextjs-with-supabase.vercel.app/opengraph-image.png">
  <h1 align="center">Next.js and Supabase Starter Kit</h1>
</a>

<p align="center">
 The fastest way to build apps with Next.js and Supabase
</p>

<p align="center">
  <a href="#features"><strong>Features</strong></a> ·
  <a href="#demo"><strong>Demo</strong></a> ·
  <a href="#deploy-to-vercel"><strong>Deploy to Vercel</strong></a> ·
  <a href="#clone-and-run-locally"><strong>Clone and run locally</strong></a> ·
  <a href="#feedback-and-issues"><strong>Feedback and issues</strong></a>
  <a href="#more-supabase-examples"><strong>More Examples</strong></a>
</p>
<br/>

## Features

- Works across the entire [Next.js](https://nextjs.org) stack
  - App Router
  - Pages Router
  - Middleware
  - Client
  - Server
  - It just works!
- supabase-ssr. A package to configure Supabase Auth to use cookies
- Password-based authentication block installed via the [Supabase UI Library](https://supabase.com/ui/docs/nextjs/password-based-auth)
- Styling with [Tailwind CSS](https://tailwindcss.com)
- Components with [shadcn/ui](https://ui.shadcn.com/)
- Optional deployment with [Supabase Vercel Integration and Vercel deploy](#deploy-your-own)
  - Environment variables automatically assigned to Vercel project

## Demo

You can view a fully working demo at [demo-nextjs-with-supabase.vercel.app](https://demo-nextjs-with-supabase.vercel.app/).

## Deploy to Vercel

Vercel deployment will guide you through creating a Supabase account and project.

After installation of the Supabase integration, all relevant environment variables will be assigned to the project so the deployment is fully functioning.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fvercel%2Fnext.js%2Ftree%2Fcanary%2Fexamples%2Fwith-supabase&project-name=nextjs-with-supabase&repository-name=nextjs-with-supabase&demo-title=nextjs-with-supabase&demo-description=This+starter+configures+Supabase+Auth+to+use+cookies%2C+making+the+user%27s+session+available+throughout+the+entire+Next.js+app+-+Client+Components%2C+Server+Components%2C+Route+Handlers%2C+Server+Actions+and+Middleware.&demo-url=https%3A%2F%2Fdemo-nextjs-with-supabase.vercel.app%2F&external-id=https%3A%2F%2Fgithub.com%2Fvercel%2Fnext.js%2Ftree%2Fcanary%2Fexamples%2Fwith-supabase&demo-image=https%3A%2F%2Fdemo-nextjs-with-supabase.vercel.app%2Fopengraph-image.png)

The above will also clone the Starter kit to your GitHub, you can clone that locally and develop locally.

If you wish to just develop locally and not deploy to Vercel, [follow the steps below](#clone-and-run-locally).

## Clone and run locally

1. You'll first need a Supabase project which can be made [via the Supabase dashboard](https://database.new)

2. Create a Next.js app using the Supabase Starter template npx command

   ```bash
   npx create-next-app --example with-supabase with-supabase-app
   ```

   ```bash
   yarn create next-app --example with-supabase with-supabase-app
   ```

   ```bash
   pnpm create next-app --example with-supabase with-supabase-app
   ```

3. Use `cd` to change into the app's directory

   ```bash
   cd with-supabase-app
   ```

4. Rename `.env.example` to `.env.local` and update the following:

```env
NEXT_PUBLIC_SUPABASE_URL=[INSERT SUPABASE PROJECT URL]
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=[INSERT SUPABASE PROJECT API PUBLISHABLE OR ANON KEY]
```

> [!NOTE]
> This example uses `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, which refers to Supabase's new **publishable** key format.
> Both legacy **anon** keys and new **publishable** keys can be used with this variable name during the transition period. Supabase's dashboard may show `NEXT_PUBLIC_SUPABASE_ANON_KEY`; its value can be used in this example.
> See the [full announcement](https://github.com/orgs/supabase/discussions/29260) for more information.

Both `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` can be found in [your Supabase project's API settings](https://supabase.com/dashboard/project/\_?showConnect=true)

5. You can now run the Next.js local development server:

   ```bash
   npm run dev
   ```

   The starter kit should now be running on [localhost:3000](http://localhost:3000/).

6. This template comes with the default shadcn/ui style initialized. If you instead want other ui.shadcn styles, delete `components.json` and [re-install shadcn/ui](https://ui.shadcn.com/docs/installation/next)

> Check out [the docs for Local Development](https://supabase.com/docs/guides/getting-started/local-development) to also run Supabase locally.

## Feedback and issues

Please file feedback and issues over on the [Supabase GitHub org](https://github.com/supabase/supabase/issues/new/choose).

## More Supabase examples

- [Next.js Subscription Payments Starter](https://github.com/vercel/nextjs-subscription-payments)
- [Cookie-based Auth and the Next.js 13 App Router (free course)](https://youtube.com/playlist?list=PL5S4mPUpp4OtMhpnp93EFSo42iQ40XjbF)
- [Supabase Auth and the Next.js App Router](https://github.com/supabase/supabase/tree/master/examples/auth/nextjs)
