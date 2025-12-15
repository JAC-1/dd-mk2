# Multi-Tenant SaaS Service & Maintenance Agreement (Draft)

> **Purpose:** Template for offering the Document Delivery Dashboard as a managed, multi-tenant SaaS platform powered by Next.js, Supabase, and encrypted document workflow services. Replace placeholders before execution.

## 1. Parties
- **Provider (Party A):** __________________________
- **Subscriber (Party B):** _________________________

## 2. SaaS Service Description
1. Party A grants Party B a subscription to the Document Delivery Dashboard SaaS ("Service"), including:
   - Zero-trust admin dashboard, form creator, and document workflows built on the Next.js 15 App Router.
   - Managed Supabase project (auth, PostgreSQL, storage) or integration with Party B’s Supabase tenancy.
   - Optional dedicated deployment footprint (Vercel project, AWS Amplify app, or private deployment) per Order Form.
2. Party A retains ownership of all platform code and infrastructure templates. Party B receives a non-exclusive, non-transferable right to use the Service during the Subscription Term.

## 3. Subscription Tiers & Hosting
| Tier | Hosting | Environments | Notes |
| --- | --- | --- | --- |
| Standard | Shared Vercel multi-tenant project | Prod + Preview | Shared Supabase instance with logical isolation |
| Dedicated Cloud | Isolated Vercel or AWS Amplify app | Dev/Stage/Prod | Separate Supabase project + per-tenant encryption keys |
| Private Cloud | Party B-owned AWS account or on-prem | Custom | Delivered via managed deployment SOW |

> Specific tier, region, and data residency requirements are defined in each Order Form.

## 4. Subscription Term & Renewal
1. Initial term: ___ months from Service activation.
2. Auto-renew for successive ___-month periods unless either party gives 60 days’ written notice.
3. Early termination fees may apply for Dedicated or Private tiers (covering infrastructure reservations).

## 5. Service Levels
| Metric | Standard Tier | Dedicated/Private Tier | Measurement |
| --- | --- | --- | --- |
| Monthly uptime | 99.5% | 99.9% | Excludes scheduled maintenance (notified 48h ahead) |
| P1 incident response | 1 hour (JST 09:00-21:00) | 30 minutes (24/7) | Acknowledgment via hotline/Slack |
| Data export availability | 72 hours | 24 hours | Encrypted archives provided via S3/Supabase storage |
| Change notification | 5 business days | 10 business days | Release notes + sandbox preview |

Service credits (percentage of monthly fees) apply if SLAs are missed—see Appendix C.

## 6. Shared Responsibility Model
| Area | Party A | Party B |
| --- | --- | --- |
| Platform security | Maintain Supabase policies, Next.js guard enforcement (`requireUserSession`), encryption roadmap execution | Manage user provisioning, MFA, and access hygiene |
| Hosting & CI/CD | Operate Vercel/AWS Amplify pipelines, monitor quotas, rotate secrets | Provide approvals for production releases and cloud credentials |
| Data protection | Encrypt data at rest/in transit, redact logs, monitor anomalies | Supply accurate data classification and retention requirements |
| Customizations | Deliver agreed multi-tenant safe customizations | Request changes via Order Form / SOW |

## 7. Data & Privacy
1. Party B owns all uploaded documents, metadata, and form definitions stored in the Service. Party A acts as data processor.
2. Provider encrypts document payloads per the roadmap in `README.md` / `docs/document-api-security-report.md`. Until full encryption launches, interim controls (short-lived signed URLs, restricted logging) remain active.
3. Party B may request a full data export (JSON + binary blobs) once per quarter at no cost; additional exports incur fees.
4. Party B may define a recurring data purge window (e.g., delete submissions older than 30/60/90 days). Party A will implement automated purging aligned to that schedule and supply completion logs upon request.
5. Personal data is processed per Japan’s APPI and any regional privacy law noted in the Order Form.

## 8. Security & Compliance
1. **Zero-trust enforcement**: Every server-side render and API route must invoke `requireUserSession` or equivalent guard with explicit role allowlists.
2. **Multi-tenant isolation**: Distinct Supabase schemas or projects per tenant; storage paths prefixed with tenant IDs; network-level isolation for Private tiers.
3. **Audit logging**: Access logs retained 180 days; anomalies escalated within 24 hours.
4. **Key management**: Rotate Supabase publishable/service keys, hosting environment secrets, and storage signing keys at least quarterly or sooner if Party B dictates. Document each rotation event and revoke superseded credentials.
5. **Penetration tests / audits**: Party A conducts annual assessments. Party B may commission additional tests with 30 days’ notice.
5. **ADR & documentation updates**: Material architectural changes documented via `docs/adr/template.md`.

## 9. Change Management & Releases
1. Party A owns feature roadmap and patch cadence. Release notes delivered at least 5 business days before production rollout.
2. Parties may test upcoming changes in sandbox environments; Party B provides acceptance feedback prior to launch.
3. API or schema deprecations require 90 days’ notice (Standard) / 180 days (Dedicated/Private).

## 10. Support & Escalation
- **Channel**: Email/ticketing + optional Slack/Teams bridge.
- **Hours**: Standard Tier (JST business hours), Dedicated/Private (24/7 for P1, business hours for others).
- **Severity matrix**:
  - P1 – Service outage/data breach (ack per SLA, workaround within 6h Standard / 4h Dedicated).
  - P2 – Major functionality impairment (response within 4h, fix within 2 business days).
  - P3 – Minor defect or enhancement request (queued per roadmap).

## 11. Fees & Billing
1. Subscription fees invoiced monthly in advance; payment due within 30 days.
2. Usage-based add-ons (storage overages, submission spikes) billed in arrears per meter definitions.
3. Professional services (custom branding, dedicated infrastructure) captured via SOW with separate rates.

## 12. Data Retention & Exit
1. Upon termination, Party B may request data export within 30 days; Party A purges data according to the purge window defined by Party B (default 60 days) unless regulations mandate longer retention.
2. Party B may also request interim purges during the subscription; Party A will execute them within agreed maintenance windows.
3. For Dedicated/Private tiers, Party A assists with Supabase/Vercel or AWS handover at standard professional-services rates.

## 13. Intellectual Property
1. Party A retains all rights to the SaaS platform code, infrastructure templates, and derivative works.
2. Party B retains ownership of uploaded content, configurations, and branding assets.
3. Party A grants Party B a limited license to use the Service during the subscription; Party B grants Party A the right to host/process its data for Service delivery.

## 14. Confidentiality
Both parties safeguard non-public information, keys, and design documents with the same care as their own confidential data (minimum commercially reasonable care). NDAs apply to subcontractors engaged for hosting or monitoring.

## 15. Governing Law & Dispute Resolution
- Governed by the laws of Japan.
- Disputes resolved via mediation, then arbitration at JCAA if unresolved within 30 days.

## 16. Signatures
| Party | Name / Title | Signature | Date |
| --- | --- | --- | --- |
| Party A | | | |
| Party B | | | |

---

### Appendix A – Reference Documents
1. `README.md` – zero-trust architecture, environment requirements, future encryption work.
2. `docs/architecture.md` – high-level platform overview.
3. `docs/document-api-security-report.md` – current security findings and remediation plan.
4. `docs/adr/template.md` – change documentation standard.

### Appendix B – Optional Addenda
1. **Data Processing Agreement (DPA)** – aligns with APPI/GDPR requirements.
2. **Custom Deployment SOW** – details for isolated AWS account or on-prem delivery.
3. **Branding & UI Customization Addendum** – scope for tenant-specific theming.

### Appendix C – Service Credit Table (Sample)
| SLA Breach | Credit |
| --- | --- |
| Uptime < target by <=1% | 5% of monthly fee |
| Uptime shortfall >1% | 10% |
| P1 response breach (>twice/quarter) | 5% |
| Data export delay beyond SLA | 3% |

Credits cap at 25% of the monthly subscription and require Party B to notify Party A within 30 days of the incident.
