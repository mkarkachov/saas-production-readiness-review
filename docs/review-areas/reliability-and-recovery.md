# Reliability and recovery

## Why this matters at early stage

Early-stage products go down. That is survivable. What is not survivable is going down and being unable to come back, or losing data with no way to restore it.

So this area is deliberately lopsided: **recovery matters far more than availability**. Nobody expects an MVP to have four nines. Customers do expect that if something breaks, their data still exists. The distinction is worth making explicitly to founders, because it redirects effort from redundancy theatre toward the cheap, high-value work of testing a restore.

The most common finding in this area, by a wide margin: backups are configured and have never been restored. Configured backups are a hypothesis. A tested restore is a fact.

## Context questions

- What happens today if the application goes down? Who finds out, and how?
- How long could you be down before it became a serious commercial problem?
- Have you promised any customer an uptime level, in a contract or on a page?
- Do you have backups? When did you last restore one?
- What data would be unrecoverable if lost?
- Has there been an outage? What happened, and how long did recovery take?
- Who can restore the system? Is it one person?
- What single component, if it stopped, would stop the product?

## Evidence to request

- Infrastructure definitions or a written description of the deployment.
- Backup configuration: schedule, retention, storage location (redacted console view is fine).
- Any restore documentation or record of a restore.
- Health check and readiness probe configuration.
- Details of third-party dependencies in the critical path.
- Notes from past incidents, if any exist.
- Hosting platform's status and availability history for the services used.

Never request production write access, and do not perform a restore yourself — recommend the founder does it, and review the result.

## Practical checks

**Ask when a restore was last performed, then ask for evidence.** "It's a managed database, it has automatic backups" is a statement about configuration, not about recoverability. Unknowns that only a test reveals: how long the restore takes, whether the application can point at the restored instance without manual reconfiguration, whether post-restore data passes integrity checks, whether anyone knows the procedure.

**Ask what the acceptable data loss window is, then compare it to the backup interval.** Daily snapshots mean up to 24 hours of lost work. For a workflow product where customers enter data all day, that may be unacceptable — and point-in-time recovery is often available on the same managed database for little extra cost. This is frequently a cheap, high-value recommendation.

**Check backup isolation.** Backups in the same account, same region, same credentials as production are vulnerable to the same account compromise or accidental deletion that would make them necessary. At least one copy should be harder to delete than the primary.

**Find the single points of failure.** Enumerate every component that must be running: application instances, database, cache if load-bearing, queue, scheduled jobs, third-party APIs in the request path. For each, ask what happens if it is unavailable for an hour. Look particularly for the *undeclared* ones — a script on a personal machine, a service only one person can restart, a personal API key on which a critical integration depends.

**Check failure behaviour of third-party calls.** Timeouts set? Retries with backoff? Does a slow payment provider hold a request open until the whole application's connection pool is exhausted? Cascading failure through an unbounded synchronous call is common and fixable.

**Check background job durability.** If the process dies mid-job, is the job lost, retried, or duplicated? Are jobs idempotent? "Retried and duplicated" causes double emails and double charges, which customers notice more than downtime.

**Check whether deployment can be rolled back.** Application rollback is usually easy. Database migration rollback is usually not — look for destructive migrations (dropping columns, renaming in place) that make rollback impossible. Note whether anyone has ever actually rolled back.

**Check the human side.** Who gets woken up? Is it one person? Can they recover from a phone? What happens during their holiday? For a solo founder this is not solvable, but it should be named, because it is a real business risk and the mitigation is documentation rather than technology.

## Common warning signals

- Backups never restored, or no record of a restore.
- Backups stored in the same account with the same credentials as production.
- No point-in-time recovery on a database holding continuously-entered customer data.
- Destructive migrations with no rollback path.
- Third-party calls in the request path with no timeout.
- Background jobs held in process memory, lost on restart.
- Non-idempotent retries on payment or email operations.
- A scheduled task with no failure alerting.
- Uptime commitments published or contracted with no supporting engineering.
- Exactly one person able to deploy or restore.
- Health checks that return `200` regardless of whether dependencies are reachable.
- A hand-configured server with no record of its setup — unrebuildable if lost.

## Stage-appropriate tradeoffs

| Choice | Reasonable early | Becomes a problem when |
| --- | --- | --- |
| Single instance, single region | Yes | An availability commitment exists, or downtime cost exceeds redundancy cost |
| Daily backups only | Sometimes | The acceptable data loss window is shorter than a day |
| Founder as the entire on-call rota | Yes | Customers expect defined response times, or the founder needs to be unreachable |
| No formal incident process | Yes | A second person must respond, or incidents recur |
| Manual recovery steps | Yes, if written down | Recovery is needed under time pressure by someone who did not write them |
| No status page | Yes | Customers start asking "is it just me?" |
| Accepting a third-party's availability as your own | Yes | That dependency's outages become your customers' problem repeatedly |

## Example findings

> **Backups are configured but have never been restored.** The managed database has daily snapshots with 7-day retention. No restore has been performed and no restore procedure is documented. Restore duration, post-restore application reconfiguration, and data integrity are therefore all unverified. Recommend restoring the latest snapshot into a scratch environment, timing it, verifying row counts on the three largest tables, and writing down the steps. Half a day of work that converts an assumption into a fact. `Now`, effort `S`. Confidence: `High`.

> **Daily snapshots imply up to 24 hours of data loss, which does not match how customers use the product.** Customers enter workflow data throughout the working day; losing a day would mean re-entering it, and in some cases it would not be reconstructable. Point-in-time recovery is available on the current database tier and would reduce the window to minutes. Recommend enabling it and confirming the retention period. `Now`, effort `XS`. Confidence: `High` on the configuration; the business impact is the founder's judgement, not mine.

> **The scheduled summary job has no failure alerting.** A cron entry on the application host runs `scripts/nightly-rollup.js`, which produces the weekly customer summary. On failure it writes to stdout and exits; nothing observes that. The likely first signal of failure is a customer noticing a missing summary. Recommend either a dead-man's-switch check or moving it to a platform scheduler with failure notification. `Next`, effort `S`. Confidence: `Medium` — the cron configuration was described in interview, not observed directly.

> **Single-instance hosting is a reasonable choice at this stage and no change is recommended.** With the current user base and no contractual uptime commitment, the cost of redundancy is not justified. The platform's restart behaviour handles process crashes. Worth revisiting if an uptime commitment is made to a customer — noting that such a commitment is a business decision with an engineering cost attached. `Informational`. Confidence: `High`.

## When to involve a specialist

- A contractual uptime commitment is being negotiated and needs an engineering basis.
- A database migration or platform move carries data loss risk.
- Recovery objectives are regulated rather than chosen.
- The system depends on infrastructure outside the reviewer's competence at the scale in question.
- A past incident's root cause is unresolved and its recurrence is plausible — a focused post-incident review, not a readiness review.

## References

- [Google SRE Book, chapter on Service Level Objectives](https://sre.google/sre-book/service-level-objectives/) — useful vocabulary; apply proportionately at early stage.
- [AWS Well-Architected Reliability Pillar](https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html)
- [StopRansomware Guide](https://www.cisa.gov/resources-tools/resources/stopransomware-guide) — current CISA guidance on offline, encrypted backups and recovery testing.
