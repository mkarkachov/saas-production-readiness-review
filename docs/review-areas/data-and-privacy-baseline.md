# Data and privacy baseline

> **Scope note.** This is baseline engineering review material. It is **not** a compliance certification, a privacy law assessment, a DPIA, or legal advice. It can identify that a legal question exists and how urgent it appears; it cannot answer it. Questions of lawful basis, transfer mechanisms, retention obligations, and breach notification duties require a qualified privacy professional. See [scope and limitations](../scope-and-limitations.md).

## Why this matters at early stage

Founders rarely know exactly what personal data their product holds. Not through carelessness — data accumulates. A logging library captures request bodies. An analytics tool records form input. A support integration copies email addresses. A CSV export ends up in someone's inbox. Six months later the honest answer to "what personal data do you have and where is it?" is "I would need to check", and that is the answer a customer's security questionnaire will not accept.

The practical goal here is a **data map**: what is held, where it lives, who it is shared with, and whether it can be recovered and deleted. Most early-stage products have never had one written down, and producing one is often the single most useful artefact a review delivers.

## Context questions

- What personal data does the product collect, and what does it actually need?
- Where are your users located? Where are your servers?
- Which third-party services receive customer data? What does each receive?
- Who on the team can access production data, and how?
- Can a customer get an export of their data? Can it be deleted on request?
- Is anything retained indefinitely? Deliberately?
- Do you have anything sensitive — health, financial, biometric, children's data, government identifiers?
- Have any customers asked about data handling, residency, or deletion?
- Is there a privacy policy, and does it match what the system does?

## Evidence to request

- Database schema with **no data** — a migration history or schema dump.
- List of third-party services and integrations.
- Logging configuration and a small sample of **redacted** log lines.
- Storage bucket configuration and access policy.
- Backup configuration and retention settings.
- Environment variable **names** with values redacted.
- The published privacy policy.
- A description of who has production access and via what mechanism.

Never request a production data dump, real customer records, or credentials.

## Practical checks

**Build the data map.** Read the schema and list every field holding personal data: names, emails, phone numbers, addresses, IP addresses, device identifiers, free-text fields where users predictably put personal information. Free-text notes fields are almost always underestimated — users put anything in them.

**Follow the copies.** Personal data leaves the primary database more often than founders expect. Check: logs, error tracking, analytics, email and support tooling, background job payloads, cached values, search indexes, spreadsheets exported for a customer, and non-production environments seeded from production. Each copy is a place data must also be protected and deleted.

**Check whether non-production uses real data.** A staging environment seeded from a production dump extends the production data boundary to a system with weaker controls and broader access. Common, understandable, and worth naming.

**Check logging for accidental capture.** Look for request-body or full-object logging on auth, profile, and payment paths. Then check whether log retention is bounded. Indefinite retention of logs containing personal data is a quiet, growing liability.

**Check encryption in transit and at rest.** HTTPS enforced everywhere including redirects, HSTS present, TLS to the database and between services. At rest: managed platforms usually encrypt by default — confirm rather than assume, and note that platform-level encryption at rest protects against a narrower set of threats than founders often believe.

**Check secret handling.** Where do secrets live? A secret manager or platform environment variables is fine; a committed `.env` file is not. Search the git history, not just the working tree — a rotated secret that is still in history is still a finding, and the recommendation is rotation, not deletion of history.

**Check storage exposure.** Any object storage bucket: is it public? Are uploaded files served through an authorization check or via unguessable-but-public URLs? Unguessable URLs are a tradeoff, not a control — name it as such.

**Check deletion capability.** Not policy — capability. If a customer asked to be deleted today, could it be done? Consider soft-delete flags that leave data in place, backups that retain deleted records for their full retention period (usually acceptable, but it should be a deliberate documented position), and third-party services holding independent copies.

**Check export capability.** Can a customer take their data out? This matters for privacy requests, for enterprise procurement, and as a signal of whether the data model is coherent.

## Common warning signals

- No inventory of third-party services; the answer to "who has your customers' data?" requires reading code.
- Full request bodies logged on authentication or profile endpoints.
- Log retention unset or unlimited.
- A production dump used to seed local or staging environments.
- `.env` files, private keys, or credentials in git history.
- Public object storage buckets, or file access relying only on URL obscurity.
- Personal data in analytics event properties.
- Soft deletion presented internally as deletion.
- No documented list of who has production data access.
- A privacy policy describing practices the system does not implement — this is a real exposure, not a documentation nit.
- Free-text fields with no guidance, holding whatever users typed.
- Sensitive category data stored without anyone having decided to store it.

## Stage-appropriate tradeoffs

| Choice | Reasonable early | Becomes a problem when |
| --- | --- | --- |
| Founder has production database access | Yes, usually necessary | The team grows, or access is neither logged nor time-bound |
| Manual deletion on request | Yes, at low volume | Volume grows, or a response deadline must be met reliably |
| No field-level encryption beyond platform defaults | Yes, for ordinary business data | Sensitive categories are stored, or a customer requires it |
| Single region hosting | Yes | A customer requires data residency in a specific jurisdiction |
| Third-party analytics with default settings | Tolerable | It captures personal data the founder has not accounted for |
| No formal data retention policy | Yes | Data volume grows, or a customer or regulator asks |
| Soft deletion | Yes, if documented and time-bounded | It is described to customers as deletion |

## Example findings

> **No inventory exists of third-party services that receive customer data.** Code review identified seven external services receiving some customer data: error tracking, product analytics, email delivery, payment processing, a support widget, a scheduling integration, and a file conversion API. The founder was aware of five. This is not currently causing harm, but it means the product cannot answer a customer's data-handling question, and it makes deletion requests hard to fulfil completely. Recommend writing the list down — a half-day task with disproportionate value. `Now`, effort `XS`. Confidence: `High`.

> **Request bodies are logged in full on the profile update endpoint.** `src/middleware/logging.ts` logs the complete request body for all `POST` and `PATCH` routes, including `/api/profile`, which carries names, email addresses, and phone numbers. Log retention is platform default and was not confirmed. Personal data therefore exists in logs, with unknown retention and a different access pattern from the database. Recommend redacting known personal fields at the logging layer and setting an explicit retention period. Confidence: `High` on the logging; `Low` on retention.

> **A database credential appears in git history.** A `.env` file containing a database connection string was committed in an early commit and removed two commits later. The credential may or may not still be valid — I did not test it. Recommend rotating it regardless, and confirming whether the repository has ever been public or shared. Removing it from history is secondary to rotation. `Now`, effort `XS`. Confidence: `High` on the presence; unknown on validity.

> **Data deletion is possible and has been exercised.** The founder demonstrated a documented deletion procedure covering the primary database and the two services holding copies, and reported using it for one customer. Backups retain deleted records for 7 days, which is a reasonable documented position. `Informational`; the only suggestion is to note the backup window in the privacy policy. Confidence: `Medium` — procedure demonstrated, not independently verified.

> **Whether the product stores data in a regulated category is unresolved.** The `notes` field on the client record is free text, and the founder noted that some customers in a care-services context may enter health-related details. Whether that is occurring, and what obligations would follow, cannot be determined from an engineering review. Recommend a privacy professional review this specifically before the product is sold further into that segment. Status: `Insufficient evidence`; specialist referral. Confidence: `Low`.

## Regulatory and contractual triggers

| Trigger | What the reviewer checks | Handoff |
| --- | --- | --- |
| SOC 2 requested by a customer | Presence of engineering controls and evidence covering access, changes, logging, backups, incidents, and vendors | GRC/SOC 2 specialist and CPA auditor |
| PHI/ePHI or a BAA may be involved | Data flows, access, logs, backups, vendors, and whether a BAA is actually in place | HIPAA/privacy/legal specialist |
| The system touches card data | Whether card data passes through the application or a hosted, tokenised payment flow is used | PCI DSS/QSA specialist |
| GDPR, UK GDPR, or data residency | Data map, storage, deletion, export, and subprocessors | Privacy counsel or DPO |
| A contract contains security commitments | Whether the system's actual technical capabilities match the commitments | Lawyer and relevant security/compliance specialist |

A trigger does not establish that a regulation applies or that the product is compliant. Record the observed facts, the unanswered question, its commercial deadline, and the specialist needed to answer it.

## When to involve a specialist

Involve a qualified privacy or compliance professional when:

- users are in the EU/EEA, UK, or other regimes with statutory obligations, and no assessment has ever been done;
- the product may hold special category data (health, biometric, religious, sexual orientation), children's data, or government identifiers;
- data crosses borders and transfer mechanisms have not been reviewed;
- a customer requires a DPA, a sub-processor list, or data residency guarantees;
- SOC 2, ISO 27001, HIPAA, or PCI DSS is required commercially;
- the privacy policy may misdescribe actual practice;
- there is any suspicion of a past breach — incident response and legal advice come first.

## References

- [GDPR, Article 32 (security of processing)](https://gdpr-info.eu/art-32-gdpr/) — engineering-adjacent, but interpretation is a legal matter.
- [ICO guide to data protection](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/) — readable, practical, UK-focused.
- [OWASP Logging Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html) — what not to log.
- [OWASP Secrets Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)
- [NIST Privacy Framework](https://www.nist.gov/privacy-framework) — structure for a data map.
