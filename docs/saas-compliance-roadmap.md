# SaaS Compliance Enablement Roadmap

**Purpose:** Outline future development tasks that keep the Document Delivery Dashboard SaaS offering aligned with the multi-tenant contract obligations, including automated data purging, key rotation, and security controls. Update this document as milestones finish.

## 1. Contract Alignment Summary
- Reference docs: `README.md`, `docs/document-api-security-report.md`, `docs/maintenance-contract-saas.md`.
- Required capabilities: zero-trust guard enforcement (`requireUserSession`), configurable purge schedules per tenant, quarterly key rotations, audit-ready logging, incident reporting, and ADR-backed change management.

## 2. Implementation Tracks

### 2.1 Guard & Access Consistency
- **Goal:** Ensure every API route/server component uses a shared guard package with role allowlists.
- **Actions:**
  1. Introduce `lib/auth/require-api-session.ts` for route handlers returning JSON (mirrors `requireUserSession`).
  2. Add lint/test checks that forbid routes without guard imports.
  3. Document guard usage in `docs/architecture.md` and ADRs when new roles (students/program managers) are added.

### 2.2 Automated Data Purging
- **Goal:** Allow Party B to define purge windows (30/60/90 days) and guarantee enforcement.
- **Actions:**
  1. Add a `tenant_policies` table storing purge interval, timezone, and notification emails.
  2. Implement a scheduled job (Supabase Edge Function or Vercel Cron + server action) to delete submissions older than the configured interval; log results to `purge_audit`.
  3. Surface purge status in the admin dashboard (next run, last run, rows removed) for transparency.
  4. Provide manual “Purge Now” trigger with confirmation + audit entry.

### 2.3 Key & Secret Rotation Automation
- **Goal:** Rotate Supabase publishable/service keys, storage signing secrets, and hosting env vars at least quarterly.
- **Actions:**
  1. Maintain an inventory YAML (`ops/secrets-inventory.yaml`) listing each credential, owner, and rotation cadence.
  2. Use GitHub Actions or Managed Secrets automation to recreate keys, update Vercel/AWS env vars, and invalidate older ones.
  3. Store rotation proofs in `docs/ops/rotation-log.md` (timestamp, operator, ticket ID).
  4. Alert if a key exceeds its maximum age (e.g., via scheduled check that opens a GitHub issue).

### 2.4 Observability & Incident Tooling
- **Goal:** Capture logs, metrics, and alerts needed for SLA/credit calculations.
- **Actions:**
  1. Centralize logs using Vercel Log Drains or AWS CloudWatch; redact bucket paths/document IDs.
  2. Create dashboards for uptime, Supabase errors, purge job success, and key-rotation status.
  3. Integrate PagerDuty/Slack for P1/P2 notifications per SLA.
  4. Automate RCA templates referencing ADRs and security reports.

### 2.5 Deployment Standardization
- **Goal:** Reuse templates for shared vs. dedicated hosting.
- **Actions:**
  1. Define `infrastructure/` IaC modules (Terraform or AWS CDK) for Supabase projects, storage buckets, and Amplify/Vercel configs.
  2. Parameterize tenant IDs, regions, and encryption settings.
  3. Provide scripts to bootstrap new tenants (create Supabase project, seed metadata, deploy Next.js) with audit logging.

### 2.6 Documentation & SOPs
- **Goal:** Keep operators aligned on responsibilities.
- **Actions:**
  1. Add runbooks under `docs/ops/` covering purge job rollback, key rotation, incident response, and tenant onboarding.
  2. Mandate ADR entries for significant security or schema changes (tie to contract Section 8/9).
  3. Publish monthly compliance summary (deployments, purges, rotations, incidents) for customers.

## 3. Automation Backlog
| Priority | Item | Owner | Notes |
| --- | --- | --- | --- |
| P0 | `require-api-session` helper + ESLint rule | Security | Needed before multi-tenant launch |
| P0 | Scheduled purge job + audit logging | Platform | Blocks configurable purge SLA |
| P1 | Secrets inventory + rotation workflow | DevOps | Align with quarterly rotation clause |
| P1 | Observability dashboards + alerts | DevOps | Required for SLA enforcement |
| P2 | Tenant onboarding CLI/templates | Platform | Speeds dedicated deployments |
| P2 | Customer-facing compliance report generator | Success | Feeds monthly reports |

## 4. External Tooling Considerations
- **Supabase Edge Functions** for timed purges and rotation verifications.
- **Vercel Cron Jobs / AWS EventBridge** for scheduled tasks when Supabase is not suitable.
- **HashiCorp Vault or AWS Secrets Manager** if future clients demand hardware-backed key storage.
- **Terraform Cloud Workspace** for tenant infrastructure lifecycle management.

## 5. Out-of-Repo Items
- If automation requires infrastructure code or secrets runbooks outside this repo, create a dedicated `ops` repository with restricted access and reference it here.
- Maintain SOC2/ISMS evidence storage (logs, RCAs, rotation proofs) in a compliance drive separate from source control.

---
**Next Review:** __________________ (set quarterly)
