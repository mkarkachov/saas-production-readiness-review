# Product context and scope — Onboardly (synthetic)

> This is a synthetic reference scenario based on common engineering patterns. It does not describe or reproduce a specific client system.

| | |
| --- | --- |
| **Product** | Onboardly (invented name) |
| **Client** | Fictional founder, referred to as "the founder" |
| **Reviewer** | Fictional independent reviewer |
| **Review dates** | 2026-03-09 to 2026-03-16 (six working days) |
| **Scope version** | 1.1, confirmed 2026-03-06 |

## 1. Why this review is happening

The founder plans to hire the first full-time engineer, starting in roughly six weeks. Separately, a prospective customer larger than any current account has sent a security questionnaire the founder does not feel able to answer.

The founder describes the concern as: "I don't know what I don't know. I built most of this myself with an AI assistant, it works, and I'm about to hand it to someone who will judge it."

## 2. Decision this review should support

Two decisions:

1. What, if anything, should be fixed before the new engineer starts, versus given to them as their first work.
2. Whether the product is in a state where the larger prospect can reasonably be onboarded.

## 3. Product

Onboardly is a B2B workflow tool for small bookkeeping practices. A practice creates a checklist template for onboarding a new client — collect identification, request bank access, set up the ledger, schedule the first review — and then tracks each client through it. Users upload supporting documents against checklist items, and the product extracts key fields from uploaded documents to save manual typing.

It replaces a shared spreadsheet plus a folder of scanned files.

| | |
| --- | --- |
| Stage | Early MVP with paying customers |
| Customer organisations | 14 paying practices |
| End users | Approximately 60 |
| Largest customer | 9 users |
| Prospect under discussion | ~40 users |
| Pricing | Per-seat monthly subscription |
| Founder background | Former bookkeeper, semi-technical, learned to build during this project |

The thing the product must never get wrong, in the founder's words: "one practice must never see another practice's client information."

## 4. Team and history

- **Months 1–5:** the founder built the application alone, working primarily with an AI coding assistant.
- **Months 4–5:** a contractor was engaged for six weeks to build two external integrations (an accounting-platform sync and a document extraction pipeline). The contractor is no longer contactable.
- **Months 6–9:** the founder has maintained and extended the product alone, at roughly two days per week alongside customer work.
- **Planned:** first full-time engineer, starting in approximately six weeks.

The founder owns the code repository and the hosting account. Two third-party service accounts are registered to the contractor's personal email address — noted during scoping and confirmed in the review.

## 5. Technology (as established during scoping)

| Layer | Choice |
| --- | --- |
| Application | TypeScript, React front end, Node.js API, single deploy unit |
| Hosting | Managed application platform, single region, one instance |
| Database | Managed PostgreSQL, daily snapshots, 7-day retention |
| Authentication | Managed third-party auth provider |
| File storage | Managed object storage, private bucket |
| Document extraction | Third-party metered API, billed per document |
| Email | Third-party transactional email service |
| CI | Pipeline runs lint, type check, and tests on pull requests |
| Error tracking | None |
| Monitoring | External uptime check against a health endpoint |

Multi-tenancy is implemented as an `organisation_id` column on tenant-owned tables, filtered per query in application code.

## 6. Scope

**In scope**

- Application repository, branch `main`, commit snapshot taken 2026-03-09.
- CI configuration.
- Hosting and database configuration, viewer access.
- Object storage bucket policy.
- Third-party service inventory.
- Cost summary for the previous three months, provided by the founder.

**Review areas included**

| Area | Depth |
| --- | --- |
| Architecture | Overview |
| Codebase maintainability | Overview |
| Authentication and authorization | Detailed |
| Data and privacy baseline | Detailed |
| Reliability and recovery | Detailed |
| Observability and operations | Detailed |
| Testing and release confidence | Overview |
| Cloud and third-party costs | Overview |
| Documentation and handover | Detailed |
| AI-assisted development | Detailed |

Depth was allocated toward the founder's two decisions. Architecture and maintainability were reviewed at overview depth only — a deliberate trade, recorded so it is not mistaken for a clean bill of health.

**Out of scope**

- Penetration testing, exploitation, or any attempt to bypass controls.
- Security audit, certification, or attestation of any kind.
- Compliance or privacy law assessment, and legal advice generally.
- Formal technical due diligence.
- Load and performance testing.
- The marketing website (separate repository, no customer data).
- Remediation work, and verification that recommendations were carried out.

## 7. Access used

| System | Level | Notes |
| --- | --- | --- |
| Application repository | Read-only | Branch `main` only |
| Hosting platform | Viewer | No deploy or configuration rights |
| Managed database | Configuration view only | No data access, no query access |
| Object storage | Policy view only | No object listing |
| Cost data | Redacted summary | Provided as a document by the founder |

Production database access was offered by the founder and declined as unnecessary. No credentials or secret values were shared at any point.

## 8. Assumptions relied upon

1. The repository snapshot reflects what is running in production.
2. The list of third-party services provided by the founder is complete.
3. No application component exists outside the systems listed in scope.
4. Cost figures in the founder-provided summary are accurate.

Assumption 2 is the weakest. Code review identified two services the founder had not initially listed, which were added; there may be others.

## 9. Evidence sources

| ID | Type | Description |
| --- | --- | --- |
| EV-01 | Repository | Application source, commit snapshot 2026-03-09 |
| EV-02 | Interview | Founder context conversation, 50 minutes, 2026-03-09 |
| EV-03 | Walkthrough | Guided product demonstration, 35 minutes, 2026-03-10 |
| EV-04 | Configuration | CI pipeline definition, from repository |
| EV-05 | Console view | Database backup configuration, redacted screenshot |
| EV-06 | Console view | Object storage bucket policy, redacted |
| EV-07 | Document | Cost summary, three months by service, redacted by founder |
| EV-08 | Command output | Test suite and local setup attempted from clean checkout |
| EV-09 | Interview | Follow-up on the notes field and customer segments, 2026-03-13 |
| EV-10 | Repository | Full commit history review |
| EV-11 | Console view | Hosting-platform uptime-check configuration, redacted |
| EV-12 | Console view | Managed authentication configuration, redacted |
| EV-13 | Console view | Repository branch-protection settings, redacted |

## 10. Limitations of this review

- Architecture and maintainability were covered at overview depth by agreement.
- Log retention could not be confirmed; the founder was unsure and the reviewer had no access to the logging service.
- The two service accounts registered to the contractor's email could not be inspected.
- No runtime testing was performed. Security-relevant findings describe patterns in code, not proven exploitability.
- The document extraction pipeline was reviewed as code only; its behaviour under failure was not observed.
- Whether the product holds regulated-category data was not resolvable — see `PRR-009`.
