# Architecture

## Why this matters at early stage

Architecture at early stage is not about elegance. It is about which decisions are cheap to reverse and which ones you will be living with in two years.

Most early SaaS architecture problems fall into two buckets, and only one of them is worth acting on:

- **Reversible** — the framework choice, the folder layout, whether business logic sits in controllers. Annoying, fixable later, rarely urgent.
- **Sticky** — tenancy model, primary key and identity choices, whether the data model can express the product's actual domain, integration boundaries other systems already depend on. These get more expensive every week, because more code and more data assume them.

A reviewer's job is to tell those apart and to spend the founder's attention on the second bucket.

## Context questions

- What does the product do, and which single flow is commercially critical?
- What is the expected growth over the next 6–12 months — users, organisations, data volume, request rate?
- Is this multi-tenant? Do customers ever need to be isolated more strongly than a shared database allows?
- Which parts are expected to change soon because the product is still finding its shape?
- Were there deliberate architectural decisions, or did the structure emerge?
- Are there external systems already integrating with it? What have you promised them?

## Evidence to request

- Read-only repository access.
- Dependency manifests and lockfiles.
- Infrastructure definitions (Terraform, CloudFormation, Pulumi, `docker-compose`, or a written description if it is hand-managed).
- Database schema — a migration history or a schema dump with no data.
- A list of external services and what each is used for.
- Any existing architecture notes or diagrams, however rough.
- A 30-minute guided walkthrough of the product.

## Practical checks

**Trace one flow end to end.** Pick signup through the core action. Follow every hop: request entry, auth, validation, business logic, persistence, side effects, response. This one exercise reveals more than reading the whole repository — including where the real complexity lives and which layers are decorative.

**Map the tenancy boundary.** For multi-tenant products, find the mechanism that separates customers: a column, a schema, a database, a row-level policy. Then find out whether *every* query respects it. A single query missing the tenant predicate is the whole boundary. Cross-reference with [authentication and authorization](./authentication-and-authorization.md).

**Look for the load-bearing accident.** In fast-built systems there is often a component that quietly became critical without anyone deciding: a scheduled script on someone's server, a webhook handler doing the real work, a spreadsheet export that a customer now depends on. Ask "what would break if this stopped?" about anything that looks incidental.

**Check state and coupling.** Where does state live? Is anything relying on in-process memory that would break with a second instance? Are background jobs idempotent? Does the system assume exactly one process, and is that assumption written down anywhere?

**Check the data model against the domain.** Can the schema express things the product already claims to do? Missing entities are commonly worked around with JSON blobs and denormalised columns, which is fine until a report or a permission rule needs them.

**Check boundaries against the team's near future.** If a second engineer joins next month, are there two areas they could work in without constant collision? This is a more useful architecture question at this stage than anything about layers.

**Check operational shape.** How many services, how many deploy units, how many things must be running for the product to work? Fewer is better early. Distributed systems are a cost paid up front for a benefit realised at scale.

## Common warning signals

Signals to investigate — not verdicts.

- Tenant identifier taken from a request parameter rather than the authenticated session.
- The same domain logic implemented differently in two places, with the difference looking unintentional.
- A background job that must run exactly once but is not guarded against concurrent execution.
- Business logic embedded in database triggers or third-party automation tools nobody mentioned.
- Microservices with a shared database — the coordination cost of services without the isolation benefit.
- Long-lived feature branches, suggesting integration is painful.
- A generated schema with no foreign keys or unique constraints where the domain clearly has them.
- Hardcoded environment-specific values in application code.
- A hand-configured server with no record of how it was set up.

## Stage-appropriate tradeoffs

| Choice | Reasonable early | Becomes a problem when |
| --- | --- | --- |
| Single monolithic application | Almost always | Genuine team-boundary or independent-scaling need — usually later than people expect |
| Shared database with a `tenant_id` column | Yes, if enforced consistently | A customer contractually requires isolation, or the enforcement is per-query rather than structural |
| Business logic in route handlers | Yes, while the domain is unstable | The same logic is needed by a second entry point (a job, a webhook, an API) |
| No caching layer | Yes | A measured, repeated hot path exists |
| Synchronous work in the request path | Yes, if fast and rarely failing | It calls a third party that can be slow, or it exceeds a few seconds |
| Single region, single instance | Yes | An availability commitment has been made |
| Managed platform over custom infrastructure | Yes, strongly | Cost genuinely outgrows the convenience — measure before assuming |

## Example findings

Accurate, specific, no alarm.

> **Tenant scoping is applied per query rather than structurally.** Ten of the twelve read paths in `src/services/` include an organisation predicate; two do not (`reports.ts`, `exports.ts`). The mechanism relies on each developer remembering. This is workable with one developer and becomes materially riskier with a second. A structural control — a scoped query helper, or row-level security in the database — would remove the reliance on memory. Confidence: `High`, from code review; runtime behaviour not tested.

> **The nightly aggregation script is a single point of failure and is not documented.** `scripts/nightly-rollup.js` is invoked by a cron entry on the application host and writes the data behind the customer-facing weekly summary. It has no retry, no alerting on failure, and is not mentioned in any documentation. If it fails silently, the first signal would likely be a customer noticing a missing summary. Confidence: `Medium` — the cron configuration was described in interview, not observed.

> **A single-application architecture is appropriate here and no change is recommended.** With one deploy unit, one database, and one developer, the current structure keeps the cost of change low. Splitting it would add operational overhead with no present benefit. Recorded as `Informational` so it is not revisited under external pressure to "modernise". Confidence: `High`.

## When to involve a specialist

- The product is entering a regulated domain where architecture has compliance implications (payments, health data, financial services).
- Sustained high-throughput or low-latency requirements need capacity modelling rather than inference.
- A customer contractually requires physical or logical isolation, or data residency in specific jurisdictions.
- The system depends on a platform outside the reviewer's competence — a specialised database, Kubernetes at scale, or ML serving infrastructure.
- A migration is being considered whose failure mode is data loss.

## References

- [AWS Well-Architected Framework](https://aws.amazon.com/architecture/well-architected/) — comprehensive; apply proportionately and ignore what does not fit the stage.
- [Twelve-Factor App](https://12factor.net/) — still a useful baseline for configuration, statelessness, and process model.
- [Microsoft Azure Architecture Center: multitenancy guidance](https://learn.microsoft.com/en-us/azure/architecture/guide/multitenant/overview) — clear treatment of tenancy model tradeoffs.
