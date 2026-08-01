# Technical findings — Onboardly (synthetic)

> This is a synthetic reference scenario based on common engineering patterns. It does not describe or reproduce a specific client system.

**Reviewer:** fictional independent reviewer
**Date:** 2026-03-16
**Scope reference:** [`product-context.md`](./product-context.md), scope version 1.1
**Register:** [`risk-register.csv`](./risk-register.csv)

## How to read this document

Each finding separates what was **observed** from what the reviewer **interprets**, and records **confidence** in the evidence:

- `High` — directly observed, reproducible with the same access.
- `Medium` — strongly supported, one inferred link.
- `Low` — partial evidence or a single verbal account.

**No exploitability testing was performed.** Where a finding describes a security-relevant pattern, that pattern was observed in code or configuration. It has not been demonstrated as exploitable, and this review is not a penetration test. See [scope and limitations](../../docs/scope-and-limitations.md).

File paths, line numbers, and identifiers below are invented for this example.

## Summary

| ID | Title | Area | Priority | Confidence | Timing | Effort |
| --- | --- | --- | --- | --- | --- | --- |
| PRR-001 | Client export endpoint takes the practice identifier from the request | Auth | Critical | High | Now | XS |
| PRR-002 | Tenant scoping is applied per query rather than structurally | Auth | High | High | Next | M |
| PRR-003 | No error tracking; failures are discovered through customer reports | Observability | High | High | Now | XS |
| PRR-004 | Backups are configured but have never been restored | Reliability | High | High | Now | S |
| PRR-005 | Document extraction retries are unbounded and uncapped per practice | Costs | Medium | High | Now | S |
| PRR-006 | Local setup cannot be completed from the written instructions | Documentation | Medium | High | Next | S |
| PRR-007 | No repository instructions exist for AI coding tools | AI-assisted | Medium | High | Next | XS |
| PRR-008 | Request bodies containing personal data are logged in full | Data | Medium | Medium | Next | XS |
| PRR-009 | Whether the notes field holds health-related data is unresolved | Data | High | Low | Next | XS |
| PRR-010 | Manual deployment by one person is an appropriate current tradeoff | Testing | Informational | High | Later | XS |

---

## PRR-001 — Client export endpoint takes the practice identifier from the request

| | |
| --- | --- |
| **Status** | Open |
| **Review area** | Authentication and authorization |
| **Priority** | Critical |
| **Likelihood** | Likely |
| **Impact** | Severe |
| **Confidence** | High |
| **Timing** | Now |
| **Effort** | XS |
| **Owner** | TBD-founder |
| **Affected capability** | Separation of one practice's client information from another's |

### Observation

`src/api/clients/export.ts:38–61` handles `GET /api/clients/export`. It reads `req.query.practiceId`, passes it directly to `buildClientExportQuery()`, and returns the resulting CSV. The authenticated user's practice identifier is available as `req.session.practiceId`. The two values are not compared in this handler.

The route is registered with `requireAuth` middleware (`src/middleware/auth.ts:14`), which verifies the session and rejects unauthenticated requests. It does not perform any tenant check.

No test exercises this route.

### Evidence

- `EV-01` — repository snapshot 2026-03-09, `src/api/clients/export.ts:38–61`, `src/middleware/auth.ts:14`
- `EV-01` — `src/api/routes.ts:52`, route registration
- `EV-03` — product walkthrough: the export feature was demonstrated and is used by customers

### Interpretation

Based on code review, an authenticated user of one practice appears able to retrieve another practice's client export by supplying a different `practiceId`. Identifiers are sequential integers, so a value belonging to another practice would not be difficult to arrive at.

I did not test this. Confirming or ruling out exploitability would require runtime testing, which was out of scope. There may be a platform-level protection I did not see, though nothing in the repository suggests one.

Two other handlers reading a tenant identifier from the request were checked and do compare it against the session (`src/api/reports/summary.ts:29`, `src/api/documents/list.ts:44`). This appears to be a single omission rather than a systemic absence of the check — which is why the tactical fix here is separated from the structural one in `PRR-002`.

### Risk

Cross-tenant exposure of client information held by bookkeeping practices. For a product whose central promise is that practices cannot see each other's clients, the consequence extends past the technical defect: it would affect customer trust, may create disclosure obligations, and directly contradicts what the founder describes as the thing the product must never get wrong.

**Priority adjustment:** the likelihood/impact grid places `Likely` × `Severe` at `Critical`, so no adjustment was needed. Worth noting that the fix is roughly an hour's work, which makes deferring it hard to justify on any grounds.

### Recommended action

1. Remove the `practiceId` query parameter from the handler and take the value from `req.session.practiceId`. The parameter serves no purpose that the session does not.
2. Search for other handlers reading a tenant identifier from `req.query`, `req.params`, or `req.body`, and apply the same change.
3. Do not onboard the prospective customer until this is done.

### Verification

An automated test authenticates as practice A, supplies practice B's identifier through the former query parameter, and asserts that the response contains only practice A's records and none of practice B's records. The test passes in CI. A manual check can provide short-term confirmation using synthetic records for two test practices.

### Limitations

Only routes under `src/api/` were reviewed. Scheduled exports, if any exist outside this directory, were not examined. Exploitability was not tested. Whether any cross-tenant access has actually occurred cannot be determined from this evidence — answering that would require access logs, which were not in scope.

### References

- [OWASP Top 10 — A01 Broken Access Control](https://owasp.org/Top10/A01_2021-Broken_Access_Control/)

---

## PRR-002 — Tenant scoping is applied per query rather than structurally

| | |
| --- | --- |
| **Status** | Open |
| **Review area** | Authentication and authorization |
| **Priority** | High |
| **Likelihood** | Possible |
| **Impact** | Severe |
| **Confidence** | High |
| **Timing** | Next |
| **Effort** | M |
| **Owner** | TBD-engineer |
| **Affected capability** | Separation of one practice's client information from another's |

### Observation

Twenty-three query functions in `src/data/` read tenant-owned tables. Twenty-two include an `organisation_id` predicate constructed in the calling function. One (`src/data/clients.ts:112`, `findClientByReference`) does not; it is currently called only from an internal maintenance script that is not exposed over HTTP.

There is no shared query helper, no repository layer, and no database row-level security policy. Each call site is responsible for adding the predicate.

### Evidence

- `EV-01` — repository snapshot, all files under `src/data/`
- `EV-01` — `src/data/clients.ts:112`
- `EV-02` — founder confirmed the convention is applied by hand

### Interpretation

The current state is close to correct: the convention is being followed in almost every case. My concern is not the present state but its durability. A convention held in one developer's head survives that developer and nothing else. The product is about to gain a second engineer and continues to be extended with AI assistance, and both of those increase the number of places where the predicate has to be remembered.

`PRR-001` is what this looks like when the convention is missed once. It will be missed again.

I did not verify runtime behaviour, and I did not attempt to reach `findClientByReference` through any HTTP path.

### Risk

The same cross-tenant exposure as `PRR-001`, reintroduced later, by someone with less context, in a place nobody thinks to check. Likelihood is `Possible` rather than `Likely` because the convention is currently well followed; impact is unchanged, because the consequence of a single omission is the same regardless of how it got there.

**Priority adjustment:** grid position for `Possible` × `Severe` is `High`, retained. Not raised to `Critical` because nothing is currently broken; not lowered because the cost of the fix grows with every new call site added.

### Recommended action

1. Introduce a query helper that requires an organisation identifier argument, so that omitting it is a type error rather than a silent data leak.
2. Migrate the 23 existing call sites to it. This is mechanical, and it is well suited to being the incoming engineer's first substantial piece of work — it teaches them the data layer while producing a durable safety property.
3. Consider PostgreSQL row-level security as a second layer. Worth evaluating, but the application-level helper delivers most of the benefit for less operational complexity at this stage.

### Verification

A test asserting that the query helper cannot be called without an organisation argument (a type-level test is sufficient), plus tests on two representative endpoints asserting that cross-practice reads return `403`. A reviewer can then confirm that no file under `src/data/` constructs a raw query against a tenant-owned table.

### Limitations

Internal maintenance scripts under `scripts/` were reviewed only for whether they are HTTP-reachable, not in detail. If the incoming engineer exposes any of them, the analysis above would need revisiting.

### References

- [OWASP Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)
- [PostgreSQL row security policies](https://www.postgresql.org/docs/current/ddl-rowsecurity.html)

---

## PRR-003 — No error tracking; failures are discovered through customer reports

| | |
| --- | --- |
| **Status** | Open |
| **Review area** | Observability and operations |
| **Priority** | High |
| **Likelihood** | Almost certain |
| **Impact** | Moderate |
| **Confidence** | High |
| **Timing** | Now |
| **Effort** | XS |
| **Owner** | TBD-founder |
| **Affected capability** | Knowing when customers are experiencing problems |

### Observation

No error tracking or aggregation service is configured. There is no such dependency in `package.json`, and no initialisation in the application entry point (`src/server.ts`) or the front-end entry point (`src/main.tsx`).

Server logs are written to standard output and collected by the hosting platform. Front-end errors are not captured anywhere.

The founder described learning about two recent issues from customer emails: a failed document upload affecting one practice, and a checklist item that could not be marked complete in a specific browser.

An external uptime check monitors the health endpoint and notifies the founder on failure.

### Evidence

- `EV-01` — `package.json`, `src/server.ts`, `src/main.tsx`
- `EV-02` — founder interview, account of the two recent issues
- `EV-11` — hosting-platform configuration, uptime check present

### Interpretation

The uptime check covers the case where the application is entirely down. It does not cover the far more common case: the application is up and a specific operation is failing for a specific customer. In that situation the time between failure and discovery is bounded only by how long a customer waits before emailing.

This also has a second-order effect worth stating plainly: without error visibility, there is no way to confirm that any other fix in this report worked. That is why it sequences early rather than because it is the most severe item.

### Risk

Customer-affecting failures persist unnoticed. The direct cost is support burden and eroded confidence; the indirect cost is that every other improvement is unmeasurable. The browser-specific issue the founder mentioned is exactly the class of problem that front-end error tracking surfaces within minutes.

**Priority adjustment:** grid position for `Almost certain` × `Moderate` is `High`, retained. The `XS` effort argues for doing it first within the `Now` horizon.

### Recommended action

1. Add a hosted error tracking service covering both server and browser errors. Free tiers are adequate at this volume.
2. Route notifications to a channel the founder actually reads.
3. Confirm the log retention setting while in the platform console — see `PRR-008`.

An afternoon of work.

### Verification

Deliberately trigger an error in a non-production environment from both the server and the browser, and confirm both appear in the service with a stack trace and a user identifier. Confirm a notification arrives.

### Limitations

I did not have access to the hosting platform's log retention configuration, so I cannot say how much diagnostic history currently exists.

### References

- [Google SRE Book — Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/)

---

## PRR-004 — Backups are configured but have never been restored

| | |
| --- | --- |
| **Status** | Open |
| **Review area** | Reliability and recovery |
| **Priority** | High |
| **Likelihood** | Possible |
| **Impact** | Major |
| **Confidence** | High |
| **Timing** | Now |
| **Effort** | S |
| **Owner** | TBD-founder |
| **Affected capability** | Recovering practices' client and checklist data after an incident |

### Observation

The managed database has automated daily snapshots with 7-day retention. Point-in-time recovery is available on the current tier and is not enabled.

No restore has been performed. No restore procedure exists in the repository or in the founder's notes. The founder stated they have not attempted one.

Snapshots are held in the same cloud account as the production database.

### Evidence

- `EV-05` — database backup configuration, redacted console screenshot
- `EV-02` — founder interview: no restore attempted, no written procedure

### Interpretation

Backups almost certainly exist — the configuration is visible. What is unverified is *recoverability*, which is a different property. Unknown: how long a restore takes, whether the application can be pointed at a restored instance without manual reconfiguration, whether the restored data passes integrity checks, and whether anyone other than the platform's documentation knows the steps.

Separately, daily snapshots imply a data loss window of up to 24 hours. Practices enter checklist progress and upload documents throughout the working day. Losing a day would mean re-entering work, and some of it — notes about a phone call with a client, for instance — is not reconstructable.

I did not attempt a restore, and I recommend the founder does it rather than the reviewer.

### Risk

An incident requiring restore is possible at any stage. The failure mode here is not "no backups" but "backups that turn out not to work, discovered at the worst possible time". The 24-hour window is a separate, quantifiable exposure.

**Priority adjustment:** grid gives `High` for `Possible` × `Major`, retained. Placed in `Now` despite not being urgent in the usual sense, because it converts an assumption into a fact for half a day of work and because it pairs naturally with writing down the recovery procedure (`PRR-006`).

### Recommended action

1. Restore the most recent snapshot into a scratch database. Record elapsed time.
2. Verify row counts on the three largest tables against the source, and open the restored data to confirm it is intact.
3. Write the steps down in the repository, including how to repoint the application.
4. Enable point-in-time recovery and confirm the retention window.

### Verification

A dated restore log in the repository showing elapsed time and the integrity checks performed, plus point-in-time recovery visible as enabled in the database configuration.

### Limitations

Whether 7-day retention is adequate depends on customer commitments, which were not reviewed. Backup isolation was noted but not assessed in depth — snapshots sharing the production account is a weaker position than an independent copy, and worth revisiting later.

### References

- [AWS Well-Architected Reliability Pillar](https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html)

---

## PRR-005 — Document extraction retries are unbounded and uncapped per practice

| | |
| --- | --- |
| **Status** | Open |
| **Review area** | Cloud and third-party costs |
| **Priority** | Medium |
| **Likelihood** | Possible |
| **Impact** | Moderate |
| **Confidence** | High |
| **Timing** | Now |
| **Effort** | S |
| **Owner** | TBD-founder |
| **Affected capability** | Predictable cost of serving each practice |

### Observation

`src/jobs/extract-document.ts:44–72` calls the third-party document extraction API. On any thrown error it retries immediately, in a `while` loop, with no backoff and no maximum attempt count. The loop exits only on success.

The API is billed per call. There is no per-practice or per-day limit on extraction volume anywhere in the codebase.

The three-month cost summary shows extraction as the second-largest line item, growing faster than the other lines.

### Evidence

- `EV-01` — `src/jobs/extract-document.ts:44–72`
- `EV-07` — cost summary, three months by service
- `EV-03` — walkthrough: document upload triggers extraction automatically

### Interpretation

A permanently failing document — an unsupported format, a corrupt file, a document that consistently triggers an API error — would retry indefinitely, each attempt billed. A practice bulk-uploading a backlog of scanned files would also generate unbounded volume with nothing to stop it.

I have no evidence that either has happened. The cost line is growing consistently with usage growth, not anomalously. This is a bounded-downside problem rather than an active one, and the recommendation is to bound it before it matters.

Costs were reviewed at overview depth from a founder-provided summary, not from billing access.

### Risk

An unexpected bill, potentially a large multiple of the current line item, from a single failing document or one enthusiastic customer. Secondary risk: a per-seat pricing model with per-document costs means a heavy-usage practice could be unprofitable without anyone noticing, since extraction volume is not measured per practice.

**Priority adjustment:** grid gives `Medium` for `Possible` × `Moderate`, retained. Placed in `Now` rather than `Next` because the change is small and the downside is unbounded — the asymmetry justifies acting early even at `Medium` priority.

### Recommended action

1. Cap retries at two attempts with exponential backoff, and mark the document as failed after that with a visible status for the user.
2. Add a per-practice daily extraction limit, set generously — the point is a ceiling, not a restriction.
3. Record extraction counts per practice so per-customer cost becomes visible.
4. Add billing alerts at 1.5x and 3x current monthly spend. Ten minutes, and applies to every cost line rather than just this one.

### Verification

A test asserting that a consistently failing extraction stops after two attempts and marks the document failed. Billing alerts visible as configured. A query returning extraction counts per practice for the last 30 days.

### Limitations

Costs were assessed from a summary, not from detailed billing. Data transfer costs were grouped into an "other" category and could not be evaluated separately.

---

## PRR-006 — Local setup cannot be completed from the written instructions

| | |
| --- | --- |
| **Status** | Open |
| **Review area** | Documentation and handover |
| **Priority** | Medium |
| **Likelihood** | Likely |
| **Impact** | Minor |
| **Confidence** | High |
| **Timing** | Next |
| **Effort** | S |
| **Owner** | TBD-founder |
| **Affected capability** | Speed at which a new engineer becomes productive |

### Observation

Following the README from a clean clone, the application did not start. Missing from the instructions:

- three required environment variables (`STORAGE_BUCKET`, `EXTRACTION_API_URL`, `AUTH_ISSUER_URL`);
- a manual database creation and migration step;
- a required Node.js version newer than the one the README specifies.

There is no example environment file. The test suite additionally requires a running PostgreSQL instance, which is not mentioned.

Separately: `src/integrations/` (approximately 1,400 lines, both external integrations) contains no comments and no tests. It was written by the contractor described in the product context, who is no longer contactable. The founder stated they avoid changing it.

No procedure is documented for deploying, rolling back, or restoring a backup.

### Evidence

- `EV-08` — setup and test suite attempted from clean checkout, output recorded
- `EV-01` — `README.md`, absence of `.env.example`, contents of `src/integrations/`
- `EV-02` — founder interview: contractor unavailable, module avoided
- `EV-10` — commit history confirming the integrations module's authorship pattern

### Interpretation

A new engineer would lose most of their first day rediscovering setup steps, and would have no written reference for the operational tasks they will eventually need to perform under pressure.

The unowned integrations module is a separate concern. It is not currently failing, and I have no evidence that it is defective. What is true is that a bug in it would have no owner and no test coverage to work from. The best time to address that is before it matters.

### Risk

Slower onboarding, with a directly calculable cost given a hire is imminent. Longer-term, operational knowledge held only verbally means the founder is a single point of failure for recovery — which interacts with `PRR-004`.

**Priority adjustment:** grid gives `Medium` for `Likely` × `Minor`, retained. `Next` rather than `Now` because the deadline is the engineer's start date, not today. It should be complete before that date, which makes it a genuine `Next` item rather than a deferrable one.

### Recommended action

1. Update the README by following it yourself on a clean machine and fixing what breaks. Add a `.env.example` with placeholder values, and a `docker-compose.yml` for the local database.
2. Write three short operational documents in the repository: deploy, roll back, restore. Numbered steps. Pair the restore document with the test in `PRR-004`.
3. Give the incoming engineer a written walkthrough of `src/integrations/` as a first-month task, while there is no pressure. This produces documentation and builds their context at the same time.

### Verification

A person who has not seen the project follows the README on a clean machine and gets the application and tests running without asking questions. The three operational documents exist and have each been followed once.

### Limitations

The integrations module was reviewed at overview depth only. I did not assess whether it is functionally correct — only that it is undocumented, untested, and unowned.

---

## PRR-007 — No repository instructions exist for AI coding tools

| | |
| --- | --- |
| **Status** | Open |
| **Review area** | AI-assisted development |
| **Priority** | Medium |
| **Likelihood** | Possible |
| **Impact** | Moderate |
| **Confidence** | High |
| **Timing** | Next |
| **Effort** | XS |
| **Owner** | TBD-founder |
| **Affected capability** | Consistency and safety of ongoing development |

### Observation

The repository contains no `AGENTS.md`, `CLAUDE.md`, `.cursorrules`, or `.github/copilot-instructions.md`. The founder confirmed most of the application was built with an AI assistant and intends to continue working that way alongside the new engineer.

Three different HTTP client patterns appear across the codebase: `fetch` with manual JSON handling in `src/api/`, a wrapper with an interceptor in `src/integrations/`, and direct `fetch` calls with differing error handling in `src/jobs/`. One has no timeout configured (`src/jobs/extract-document.ts:48`).

The commit history contains several large commits touching many files with generic messages, alongside smaller focused ones.

### Evidence

- `EV-01` — repository contents, absence of instruction files
- `EV-01` — `src/api/`, `src/integrations/`, `src/jobs/` HTTP call sites
- `EV-02` — founder interview on tooling and working method
- `EV-10` — commit history review

### Interpretation

The absence of instructions is not itself a defect, and the code produced is better than the volume of it would suggest. The relevant point is forward-looking: several recommendations in this report — use the scoped query helper from `PRR-002`, do not add dependencies casually, keep authorization checks server-side — will only hold if they are stated somewhere the tooling and the new engineer both see. Otherwise they depend on the founder remembering to repeat them.

The three HTTP patterns are a symptom of the same thing: each was generated without knowledge of the others. Each works. Together they mean inconsistent timeout and retry behaviour and more for a newcomer to learn.

I am not drawing conclusions about code quality from commit sizes. It is a signal about where review attention was thinner, and it informed where I looked, nothing more.

### Risk

Recommendations from this review erode over subsequent development. New generated code reintroduces patterns that were deliberately removed — most consequentially, tenant scoping.

**Priority adjustment:** grid gives `Medium` for `Possible` × `Moderate`, retained. The `XS` effort and the compounding benefit make this good value; it is `Next` rather than `Now` only because nothing breaks today.

### Recommended action

Add an `AGENTS.md` at the repository root stating, concretely:

- the tenancy rule: every query against a tenant-owned table goes through the scoped helper;
- authorization is server-side; never rely on the front end;
- no new dependencies without explicit approval;
- how to run tests and what must pass before a change is proposed;
- one canonical HTTP client pattern, with a required timeout;
- what requires human approval: migrations, auth changes, infrastructure, anything touching billing.

Keep it short and true. Instructions describing patterns the codebase does not follow make generation worse, not better.

### Verification

`AGENTS.md` exists, its claims match the codebase, and a subsequent generated change that would violate one of its rules is caught in review or by CI.

### Limitations

The founder's actual working method with AI tools was described verbally and not observed. I did not review any tool's configuration or history.

### References

- [OpenSSF Concise Guide for Evaluating Open Source Software](https://best.openssf.org/Concise-Guide-for-Evaluating-Open-Source-Software)

---

## PRR-008 — Request bodies containing personal data are logged in full

| | |
| --- | --- |
| **Status** | Open |
| **Review area** | Data and privacy baseline |
| **Priority** | Medium |
| **Likelihood** | Possible |
| **Impact** | Moderate |
| **Confidence** | Medium |
| **Timing** | Next |
| **Effort** | XS |
| **Owner** | TBD-founder |
| **Affected capability** | Control over where client personal data is stored |

### Observation

`src/middleware/request-log.ts:18–31` logs the complete request body for all `POST`, `PATCH`, and `PUT` requests. Applied globally in `src/server.ts:41`, this includes `/api/clients` (client names, email addresses, phone numbers) and `/api/users/profile`.

No field redaction is configured. Logs go to the hosting platform's collector. The retention setting could not be determined: the founder was unsure and the reviewer had no console access to the logging service.

Authentication is handled by the third-party provider, so credentials do not pass through this middleware.

### Evidence

- `EV-01` — `src/middleware/request-log.ts:18–31`, `src/server.ts:41`
- `EV-02` — founder unable to confirm retention setting

### Interpretation

Personal data belonging to practices' clients exists in application logs, in a system with a different access pattern and a different retention behaviour from the database. Whoever can read logs can read that data, and deleting a client record from the database does not remove it from logs.

Confidence is `Medium` rather than `High` because the logging code is unambiguous but the consequence depends on retention, which is unknown. If retention is 24 hours the exposure is small; if it is indefinite it grows every day.

This is an engineering observation. Whether it creates an obligation under any data protection regime is a question for a privacy professional — see `PRR-009`.

### Risk

An unintended, growing copy of client personal data in a location nobody is tracking, which also undermines the ability to honour a deletion request completely.

**Priority adjustment:** grid gives `Medium` for `Possible` × `Moderate`, retained. Not raised despite the `XS` fix, because the exposure is internal rather than external.

### Recommended action

1. Redact known personal fields at the logging layer — allow-list the fields worth logging rather than deny-listing the sensitive ones. Log method, path, status, duration, user identifier, and request identifier; do not log bodies.
2. Confirm the retention setting and set it explicitly to 30 days.
3. Do both while in the console for `PRR-003`.

### Verification

A test asserting that a `POST /api/clients` request produces a log line containing no value from the request body. Retention visible as an explicit setting in the platform configuration.

### Limitations

Log retention unconfirmed. I did not review log samples, so I cannot state what is currently held — only what the code writes. Whether the logging platform is in scope for any data protection obligation was not assessed.

### References

- [OWASP Logging Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html)

---

## PRR-009 — Whether the notes field holds health-related data is unresolved

| | |
| --- | --- |
| **Status** | Insufficient evidence |
| **Review area** | Data and privacy baseline |
| **Priority** | High |
| **Likelihood** | Possible |
| **Impact** | Major |
| **Confidence** | Low |
| **Timing** | Next |
| **Effort** | XS |
| **Owner** | TBD-specialist |
| **Affected capability** | Lawful and appropriate handling of client information |

### Observation

`clients.notes` is an unconstrained free-text column with no length limit, no guidance in the interface, and no classification anywhere in the codebase. It is displayed on the client detail screen and included in the CSV export.

In follow-up interview, the founder noted that three of the fourteen practices serve care-sector clients, and that a note might record something such as why a client's paperwork is delayed — which could include health-related information. The founder had not previously considered this and did not know whether it was occurring.

The reviewer had no access to production data and did not inspect any notes content.

### Evidence

- `EV-01` — `migrations/0007_add_client_notes.sql`, `src/components/ClientDetail.tsx`
- `EV-09` — founder follow-up interview, 2026-03-13

### Interpretation

I cannot determine whether the product holds special-category data, because that depends on what users have typed and I have no visibility into it — correctly so. The founder cannot answer it either.

If such data is present, obligations may follow that are stricter than those for ordinary business data. Which obligations, and whether they apply, is a legal question about jurisdiction, data subject, and processing purpose. It is outside both the scope of this review and the competence of an engineering reviewer, and I am not going to guess at it.

This is recorded as `Insufficient evidence` rather than as a finding with a recommendation to fix, because the first step is establishing the facts, not changing the system.

### Risk

Potential handling of regulated-category data without the corresponding controls or legal basis. Impact is `Major` because the consequence would be regulatory and contractual rather than technical, and the founder is actively selling into the segment where it is most likely.

**Priority adjustment:** `Possible` × `Major` gives `High`, retained despite `Low` confidence. Confidence describes the evidence, not the importance — and the recommendation is correspondingly cheap, because it is to get the evidence rather than to build anything.

### Recommended action

1. Ask a privacy professional a narrow question: given a free-text field where users may enter health-related information about individuals, in the relevant jurisdictions, what applies and what should change? An hour of specialist time, not an engagement.
2. In the meantime, add interface guidance next to the notes field asking users not to enter health or other sensitive personal information. Cheap, immediate, and reduces the inflow while the question is being answered.
3. Do not sell further into the care-sector segment on the assumption that the current handling is adequate.

### Verification

A written answer from a privacy professional to the specific question, and a decision recorded either way. If controls are required, they become their own finding with their own verification.

### Limitations

Confidence is `Low` throughout. This rests on one verbal statement in a follow-up conversation and a schema observation. No production data was inspected, and this review offers no legal opinion.

### References

- [GDPR Article 9 — processing of special categories of personal data](https://gdpr-info.eu/art-9-gdpr/)

---

## PRR-010 — Manual deployment by one person is an appropriate current tradeoff

| | |
| --- | --- |
| **Status** | Accepted risk |
| **Review area** | Testing and release confidence |
| **Priority** | Informational |
| **Likelihood** | Possible |
| **Impact** | Minor |
| **Confidence** | High |
| **Timing** | Later |
| **Effort** | XS |
| **Owner** | TBD-founder |
| **Affected capability** | Ability to ship changes safely |

### Observation

Deployment is a four-step manual process performed by the founder: merge to `main`, wait for CI, trigger the platform deploy, check the health endpoint. It takes under ten minutes. Releases happen roughly weekly.

Rollback is a platform-level revert to the previous build, which the founder has performed twice successfully.

CI runs lint, type check, and tests on every pull request and is required to pass before merge. Test coverage is 41%, concentrated on validation logic and the checklist state machine. There is no staging environment.

Pending migrations were checked: none are destructive.

### Evidence

- `EV-04` — CI pipeline definition
- `EV-13` — repository branch-protection settings, redacted console view
- `EV-02` — founder interview, deploy and rollback account
- `EV-01` — pending migrations under `migrations/`
- `EV-08` — coverage report recorded with the clean-checkout command output

### Interpretation

This is a reasonable setup for a one-person team at weekly release frequency. The branch-protection settings make CI a merge gate, and the founder's account indicates that rollback has been exercised rather than assumed.

Automating the deploy would be a modest improvement with no current problem to solve. A staging environment would address different failure modes from rollback, including integration, configuration, and migration problems before they reach production. No evidence reviewed here shows that adding one is the best use of the next two weeks, but rollback is not a substitute for it.

The relevant caveat is not technical: two of the ten items in this report will change this picture. When the new engineer starts, two people deploying a manual process is a different situation, and the tenancy work in `PRR-002` will make test coverage on the data layer matter more.

Recorded as `Informational` and `Accepted risk` because no action is recommended now. The grid position for `Possible` × `Minor` is `Low`; it is recorded as `Informational` to make clear this is a deliberate acceptance rather than an unaddressed low-priority item.

### Risk

Low at present. The realistic failure mode is a step skipped under time pressure, mitigated by a rollback path that works.

### Recommended action

No action now. Revisit when the new engineer starts, at which point:

- automate the deploy so that both people trigger the same path;
- add a lightweight release record so a problem can be correlated with a deploy;
- add tests on the tenancy boundary as part of `PRR-002`.

### Verification

Not applicable — nothing is being changed. When revisited: a single automated deploy path used by both engineers, and a record of what was deployed when.

### Limitations

Testing and release confidence was reviewed at overview depth. I read a sample of tests rather than all of them, and I did not evaluate whether coverage of the checklist state machine is meaningful in detail.

---

## Areas found to be in reasonable condition

These were examined and no action is recommended. Recorded so the founder knows what not to spend money on, and so a future reader does not assume they were skipped.

- **Authentication configuration.** Authentication is delegated to a managed provider. Session cookies are `HttpOnly`, `Secure`, and `SameSite=Lax`; the reviewed configuration requires email verification before first access and sets a 24-hour token lifetime with refresh. No finding was raised from the settings reviewed. Confidence: `High` (`EV-01`, `EV-12`).

- **Front-end consistency.** Component code uses a single state management approach and a consistent structure, and the two most complex forms have meaningful tests. Whatever process produced this worked, and the same approach applied to the API layer would address part of `PRR-007`. Confidence: `Medium` — reviewed at overview depth (`EV-01`).

- **Object storage configuration.** The bucket policy marks the bucket private, and the reviewed application endpoint checks the requesting user's practice before issuing a time-limited signed URL. No finding was raised from this path. Confidence: `High` (`EV-06`, `EV-01` — `src/api/documents/download.ts`).

- **Infrastructure cost proportion.** Fixed hosting and database costs are a modest share of monthly recurring revenue with little usage-based variability, apart from the extraction API addressed in `PRR-005`. Confidence: `Medium` — based on a founder-provided summary (`EV-07`).

## Review limitations

- Architecture and codebase maintainability were reviewed at overview depth by agreement; depth was allocated to authorization, data, reliability, observability, handover, and AI-assisted development.
- No runtime or exploitability testing was performed. Security-relevant findings describe observed patterns only.
- Log retention could not be confirmed (`PRR-008`).
- The two third-party service accounts registered to the former contractor's email address could not be inspected. Ownership transfer was raised with the founder directly and is not tracked as a finding here because it was resolved during the review.
- `src/integrations/` was reviewed at overview depth; functional correctness was not assessed.
- Assumption that the founder's list of third-party services is complete proved partly wrong during the review (two were added). Others may remain.
- Whether the product holds regulated-category data is unresolved (`PRR-009`).
- No customer data was accessed at any point.

## Specialist referrals

| Finding | Question to answer | Specialist |
| --- | --- | --- |
| `PRR-009` | Given a free-text field where users may enter health-related information, what obligations apply and what should change? | Privacy professional |
| `PRR-001`, `PRR-002` | If the prospective customer requires proof rather than review, is the tenancy boundary exploitable? | Penetration tester |
