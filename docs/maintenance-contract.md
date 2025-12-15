# Document Delivery Dashboard Maintenance Contract (Draft)

> **Purpose:** This document captures a Japan-style maintenance agreement outline for the Document Delivery Dashboard (Next.js + Supabase stack) suitable for deployment on Vercel or AWS Amplify. Replace placeholders before execution.

## 1. Parties
- **Party A (Provider):** __________________________
- **Party B (Client):** _____________________________

## 2. Objectives
1. Maintain continuous, secure delivery of the Document Delivery Dashboard, including Supabase services, Drizzle migrations, and custom API routes under `app/api/*`.
2. Uphold the zero-trust principles defined in `README.md` (e.g., every server render invokes `requireUserSession`, client components rely on guarded parents, metadata-only document handling roadmap).
3. Ensure hosting compliance whether the workload resides on Vercel (preferred) or AWS Amplify (alternate) with Supabase as the backing auth/database layer.

## 3. Scope of Services
1. **Application Maintenance**
   - Next.js 15 App Router codebase, server components, and shared UI primitives.
   - Supabase Auth configuration, secrets rotation, and Drizzle ORM schema alignment.
   - API routes for admin dashboard, forms, programs, students, and document workflows.
2. **Infrastructure & Hosting**
   - **Vercel**: project setup, Supabase integration, environment variable management, preview deployments, log retention.
   - **AWS Amplify**: app creation, build pipelines, environment variable injection, IAM guardrails for Supabase keys.
3. **Database & Storage**
   - PostgreSQL (Supabase) schema migrations via `drizzle-kit generate` and migration application.
   - Supabase Storage bucket governance for `Documents` (permissions, lifecycle policies).
4. **Security Operations**
   - Guard enforcement reviews, audit logging, incident handling, and encryption roadmap execution per `docs/document-api-security-report.md`.
5. **Support & Training**
   - Knowledge transfer sessions, onboarding walkthroughs, and documentation updates (`docs/architecture.md`, ADRs).

## 4. Hosting Responsibilities
1. **Party A**
   - Provision CI/CD pipelines (Vercel or Amplify) and ensure `npm run build`/`npm run lint` succeed before deployments.
   - Maintain Supabase service roles, publishable keys, and secrets in the selected hosting platform.
   - Monitor hosting quotas (functions, storage, bandwidth) and report thresholds to Party B.
2. **Party B**
   - Provide verified Supabase project access (Owner or Dev) and hosting account credentials.
   - Approve production cutovers and scheduled maintenance windows at least 3 business days in advance.

## 5. Service Levels (Sample)
| Item | KPI | Commitment |
| --- | --- | --- |
| Platform availability | >= 99.5% per calendar month (excluding planned maintenance) | Party A monitors and reports monthly |
| Incident response | Acknowledge P1 within 1 hour, P2 within 4 hours (JST) | Hotline/email per Section 9 |
| Resolution targets | P1 mitigated within 6 hours, P2 within 1 business day | Escalation if exceeded |
| Change delivery | Approved minor fixes deployed within 3 business days | Includes guard fixes, logging tweaks |

> Final SLAs must match the client’s procurement standards. Adjust times or penalties accordingly.

## 6. Security & Compliance Obligations
1. **Zero-Trust Enforcement**
   - Every server-side route must invoke `requireUserSession` with role allowlists before rendering sensitive data.
   - API responses must avoid plaintext document exposure where future encryption metadata is available.
2. **Supabase & Auth**
   - Quarterly review of Supabase policies, RLS rules, and metadata roles (`admin`, future student roles).
   - Access logs retained for at least 180 days; anomalies escalated per Section 9.
3. **Encryption Roadmap Alignment**
   - Maintain backlog items for `lib/encryption` work (metadata-only storage, client-side encryption helpers).
   - No plaintext document blobs may persist once encryption rollout is complete.
4. **Logging & Monitoring**
   - Redact document IDs, bucket paths, and PII from production logs.
   - Integrate hosting logs with Party B’s SIEM where feasible.
5. **Compliance**
   - Follow Japanese privacy statutes (APPI) and any industry codes communicated by Party B.

## 7. Operational Procedures
1. **Deployments**
   - Use `npm run lint` and `npm run build` as mandatory pre-flight gates.
   - For Amplify, ensure build images contain Node.js LTS and Supabase CLI if needed.
2. **Database Changes**
   - Draft migrations via Drizzle, document changes in ADRs, seek Party B approval before execution.
3. **Backups**
   - Supabase point-in-time recovery retained per paid plan; Party A validates backup integrity monthly.
4. **Documentation**
   - Update `docs/architecture.md`, ADR logs, and internal runbooks after each major change.
5. **Training & Knowledge Transfer**
   - Provide quarterly workshops or documentation refreshers for Party B’s operators.

## 8. Change Management
1. Party B submits enhancement or change requests using the agreed ticketing system.
2. Party A supplies an impact analysis (scope, risk, schedule, cost) within 5 business days.
3. Changes are categorized (Minor, Major, Emergency) with corresponding approval workflows.
4. ADRs must be created for any schema, dependency, or security posture change per `docs/adr/template.md`.

## 9. Incident & Escalation Process
1. **Severity Criteria**
   - P1: Production outage, data breach, or zero-trust control failure.
   - P2: Major functionality impairment (e.g., document downloads failing for all users).
   - P3: Minor defects or cosmetic issues.
2. **Communication**
   - Primary: ____________________ (email/phone, JST business hours)
   - Secondary: __________________ (24/7 hotline or messaging channel)
3. **Reporting**
   - Initial incident report within 12 hours for P1/P2.
   - Root cause analysis (RCA) within 3 business days, including remediation tasks.

## 10. Deliverables & Reporting
1. Monthly maintenance report summarizing deployments, incidents, Supabase metrics, and pending risks.
2. Quarterly roadmap review covering encryption progress, guard audits, and hosting cost trends.
3. Security report updates when gaps (e.g., document API issues) are closed or new risks arise.

## 11. Fees & Payment (Placeholder)
- Monthly retainer: ____________________
- Out-of-scope hourly rate: _____________
- Payment terms: ___ days from invoice receipt.

## 12. Term & Termination
1. Initial term: ___ months from signature date; auto-renews unless either party gives 60 days’ notice.
2. Immediate termination rights for material breach (including security negligence) with 15 days to cure.
3. Upon termination, Party A hands over source code, Supabase environment settings, and documentation.

## 13. Confidentiality & IP
1. Source code, Supabase schemas, and proprietary form definitions remain the property of Party B unless otherwise agreed.
2. Party A shall not disclose credentials or data except to authorized personnel bound by NDA.

## 14. Governing Law & Dispute Resolution
- Governed by the laws of Japan.
- Disputes resolved via arbitration at the Japan Commercial Arbitration Association (JCAA) unless both parties prefer mediation.

## 15. Signatures
| Party | Name / Title | Signature | Date |
| --- | --- | --- | --- |
| Party A | | | |
| Party B | | | |

---

**Appendix A – Reference Materials**
1. `README.md` (architecture, zero-trust policy, deployment scripts)
2. `docs/architecture.md` (platform overview)
3. `docs/document-api-security-report.md` (current document API gaps and action items)
4. `docs/adr/template.md` (change log requirements)

**Appendix B – Hosting Profiles**
- **Vercel**
  - Use Supabase integration for automatic env injection.
  - Enable preview deployments per pull request; require security review before production promotion.
- **AWS Amplify**
  - Configure Amplify environments (dev/stage/prod) with separate Supabase credentials.
  - IAM policies to limit access to Supabase secrets; rotate Amplify service role credentials quarterly.
