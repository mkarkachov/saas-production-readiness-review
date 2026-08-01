# Cloud and third-party costs

## Why this matters at early stage

Cost is a technical property of a system, but founders experience it as a business surprise. At early stage the absolute numbers are usually small; what matters is the **shape** of the cost curve and whether anyone would notice it bending.

Three distinct problems hide behind "our bill went up":

1. **Waste** — paying for things nobody uses. Annoying, easy to fix, rarely urgent.
2. **Coupling to the wrong metric** — cost that scales with something other than revenue: rows scanned, tokens generated, events ingested, seats provisioned but unused. This is the one that matters, because it can make growth unprofitable.
3. **No visibility** — nobody would notice a tenfold increase until the invoice arrives. This is the one that turns a small problem into a large one.

For products with usage-based AI APIs, item 2 deserves particular attention. A per-request cost that exceeds per-request revenue is a business model problem wearing an engineering costume, and it is worth surfacing plainly.

## Context questions

- What do you spend monthly on hosting and third-party services?
- Has that changed sharply recently? Do you know why?
- Which costs grow with usage, and with *which* usage?
- What do you charge, and how does that compare per customer or per action?
- Are you paying for anything you are not sure you use?
- Are there commitments, annual plans, or minimums?
- Would you notice if a cost doubled next week?
- Are you on free tiers that a growth event would push you off?

## Evidence to request

- Last three months of hosting and service costs, summarised by service — redacted of account identifiers.
- List of third-party services and subscription tiers.
- Infrastructure definitions, showing resource sizes.
- Any billing alerts or budget configuration.
- Approximate usage figures: active organisations, requests, storage, key third-party call volumes.
- Pricing model of the product itself, at a high level.

Cost data is commercially sensitive. Summaries are enough; a full invoice is rarely needed.

## Practical checks

**Get to a per-unit number.** Divide monthly infrastructure cost by active customer organisations, then compare with revenue per organisation. It is rough and it is enough to answer the important question: does serving a customer cost a rounding error, or a meaningful share of what they pay? Founders often have not done this calculation, and it reframes several other decisions.

**Find what scales with what.** For each significant cost line, name the driver: requests, storage, compute time, seats, events, tokens, egress. Then ask whether that driver correlates with revenue. Cost driven by *data volume retained* rather than *customers served* is the classic mismatch — storage and log costs grow forever while revenue does not.

**Look for the cost that grows without usage growing.** Log retention, database size from never-deleted rows, unpruned backups, accumulated object storage. These grow with time regardless of customers, which makes them uniquely bad.

**Check for waste, briefly.** Oversized instances, unattached volumes, idle environments left running, duplicate services doing the same job, subscriptions on paid tiers with no meaningful usage. Worth an hour, not worth a day — the amounts are usually small early.

**Check AI and usage-based API costs specifically.** If the product calls a model API: what is the cost per user action? Is there caching for repeated identical requests? Is there any per-customer limit? Is there a retry loop that could multiply cost on failure? A retry-on-error loop around an expensive API call is a genuine runaway risk, and it is cheap to bound.

**Check for runaway potential.** Anything with no upper bound: unbounded retries, recursive triggers (a function that writes to storage that triggers the same function), autoscaling with no maximum, unpaginated queries over growing tables. Ask "what is the worst plausible bill next month if something goes wrong?" — not the expected bill.

**Check whether cost is observed at all.** Billing alerts at a couple of thresholds cost nothing and convert a month-end surprise into a same-day signal. Their absence is a common, trivially fixable finding.

**Check free tier exposure.** List services on free tiers, what limit each has, and what happens at the limit — a bill, throttling, or a hard stop. A hard stop on a free tier is an availability risk disguised as a cost item.

**Check egress and data transfer.** Often the least understood line item. File-heavy products serving downloads directly from object storage without a CDN can find egress dominating their bill.

## Common warning signals

- No billing alerts or budget thresholds.
- Nobody able to explain the largest line item.
- Cost per customer of the same order as revenue per customer.
- Log or backup retention set to unlimited.
- Idle staging or experimental environments running continuously.
- Autoscaling with no upper bound.
- Retry loops around metered APIs.
- No caching for identical repeated expensive calls.
- Per-customer usage of a metered service unmeasured, so unprofitable customers are invisible.
- Free tiers close to their limits with no plan.
- Annual commitments made on early-stage usage assumptions.
- Development and production sharing an account, making attribution impossible.

## Stage-appropriate tradeoffs

| Choice | Reasonable early | Becomes a problem when |
| --- | --- | --- |
| Managed platform at a premium over raw infrastructure | Yes, strongly — engineering time costs more | The gap becomes a large share of revenue, measured not assumed |
| Oversized instances for headroom | Yes | Headroom is 10x and the amount is material |
| No cost allocation per customer | Yes | Usage varies widely between customers, or pricing needs revisiting |
| Paying for convenience tooling | Yes | Several tools overlap and none is fully used |
| Free tiers in the critical path | Tolerable | An outage or hard stop would affect customers |
| No reserved capacity or commitments | Yes — keep flexibility | Usage is genuinely stable and predictable |

## Example findings

> **Monthly infrastructure cost is approximately 6% of monthly recurring revenue, which is healthy at this stage.** Hosting, database, and error tracking total a modest fixed amount with little usage-based variability. No action recommended. `Informational`. Confidence: `Medium` — based on a founder-provided cost summary rather than direct billing access.

> **The document-processing API call has no per-customer limit and is inside a retry loop.** `src/jobs/process-document.ts` retries failed conversions up to five times with no backoff and no cap on documents per customer per day. The service is billed per call. A customer bulk-uploading, or a persistently failing document, could multiply this cost line without anything preventing it. Recommend a daily per-organisation cap and exponential backoff with a maximum of two retries. `Now`, effort `S` — this is a small change that removes an unbounded downside. Confidence: `High`.

> **Log retention is unlimited and the log volume is growing.** The logging service retains everything with no expiry configured. Cost currently modest but growing monotonically with time rather than with customers, and it also extends the window during which personal data in logs is held (see the data baseline area). Recommend a 30-day retention setting. `Next`, effort `XS`. Confidence: `High`.

> **No billing alerts are configured.** No budget threshold or notification exists on any of the four paid services. A cost anomaly would first be visible on the monthly invoice. Recommend alerts at 1.5x and 3x the current monthly spend. Ten minutes of work. `Now`, effort `XS`. Confidence: `High`.

> **Insufficient evidence on the data transfer line item.** The cost summary provided groups transfer costs into a single "other" category. Since the product serves customer file downloads directly from object storage, egress may be a growing component, but this cannot be assessed without a detailed breakdown. Recommend the founder review a detailed bill and share the transfer figure. Status: `Insufficient evidence`. Confidence: `Low`.

## When to involve a specialist

- Large cloud commitments, reserved instances, or enterprise agreements are being negotiated.
- A significant re-platforming is proposed on cost grounds — model it properly before committing, and beware that migration effort is usually underestimated.
- Cost allocation must be per-customer for pricing or investor reporting purposes.
- Deep platform-specific optimisation is needed at a scale where the savings justify specialist time.

## References

- [AWS Well-Architected Cost Optimization Pillar](https://docs.aws.amazon.com/wellarchitected/latest/cost-optimization-pillar/welcome.html)
- [FinOps Foundation framework](https://www.finops.org/framework/) — heavyweight for early stage; the vocabulary is still useful.
- [Google Cloud cost management best practices](https://cloud.google.com/cost-management) — budgets and alerts, which is the part that matters early.
