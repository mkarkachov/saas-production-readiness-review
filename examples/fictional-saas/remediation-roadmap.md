# Remediation roadmap — Onboardly (synthetic)

> This is a synthetic reference scenario based on common engineering patterns. It does not describe or reproduce a specific client system.

**Prepared for:** the founder
**Reviewer:** fictional independent reviewer
**Date:** 2026-03-16
**Findings reference:** [`findings.md`](./findings.md)

## Assumptions behind this plan

- Available capacity: the founder, roughly two days per week, until the new engineer starts.
- The first full-time engineer starts in approximately six weeks.
- The prospective 40-user practice is in active discussion with no fixed date.
- No other fixed deadlines.

If the prospect's timeline firms up, the `Now` column becomes a gate on that conversation rather than a general plan. If the hire slips, the `Next` items slip with it — except `PRR-002`, which should not wait indefinitely.

## Now — next two weeks

| # | Finding | Action | Effort | Owner | Done when |
| --- | --- | --- | --- | --- | --- |
| 1 | `PRR-001` | Take the practice identifier from the session rather than the query string in the export handler; remove the parameter; grep for the same pattern elsewhere | 1 hour | Founder | A test authenticating as practice A returns only practice A's records even when practice B's identifier is supplied |
| 2 | `PRR-003` | Add hosted error tracking for server and browser; route notifications to a channel you read; confirm log retention while in the console | Half a day | Founder | Deliberate errors from server and browser both appear with stack traces, and a notification arrives |
| 3 | `PRR-004` | Restore the latest snapshot to a scratch database, time it, verify row counts on the three largest tables, write the steps down, enable point-in-time recovery | Half a day | Founder | A dated restore log exists in the repository and point-in-time recovery shows as enabled |
| 4 | `PRR-005` | Cap extraction retries at two with backoff, add a generous per-practice daily limit, record per-practice extraction counts, set billing alerts at 1.5x and 3x | 1 day | Founder | A failing extraction stops after two attempts and is marked failed; billing alerts configured |

**Why this order.** Item 1 is a possible cross-practice data exposure and takes an hour — nothing should go before it. Item 2 comes second because it is an enabler: until errors are visible, you cannot tell whether anything else you do worked. Items 3 and 4 are both about converting unbounded unknowns into bounded ones, and item 3 comes first because data loss is irreversible while an unexpected bill is not.

**Total effort:** roughly three days, which is about a week and a half at two days per week.

**Gate:** I would complete items 1 and 3 before onboarding the prospective practice. Items 2 and 4 are not gates, but they are cheap.

## Next — before the new engineer starts, and their first month

| # | Finding | Action | Effort | Owner | Trigger |
| --- | --- | --- | --- | --- | --- |
| 1 | `PRR-008` | Replace request-body logging with an allow-list of fields; set log retention to 30 days | 20 min | Founder | Do it while in the console for `PRR-003` |
| 2 | `PRR-006` | Fix the README by following it on a clean machine; add an example environment file and a compose file for the local database; write short deploy, rollback, and restore documents | 1–2 days | Founder | Before the engineer's start date |
| 3 | `PRR-007` | Add `AGENTS.md` with the tenancy rule, server-side authorization, no-new-dependencies rule, test command, one HTTP client pattern, and the list of changes needing your approval | Half a day | Founder | Before the engineer's start date — they should read it on day one |
| 4 | `PRR-009` | Ask a privacy professional the narrow question about the notes field; add interface guidance asking users not to enter sensitive personal information | 1 hour of your time, plus specialist | Specialist | Before selling further into the care-sector segment |
| 5 | `PRR-002` | Introduce a query helper requiring an organisation argument; migrate the 23 call sites; add cross-practice tests | 1–2 weeks | New engineer | Their first substantial project |

**Why now and not sooner.** Items 2 and 3 are keyed to the hire: they cost you time now and save the engineer time later, and doing them earlier gains nothing. Item 1 is trivial and only appears here because it shares a console session with a `Now` item. Item 5 is deliberately the engineer's work rather than yours — it is mechanical, well-scoped, teaches them the data layer, and produces a permanent safety property. It is a better first task than a feature.

**Total effort:** roughly three days of your time, plus two weeks of the new engineer's.

## Later — condition-triggered

| Finding | Action | Effort | Trigger |
| --- | --- | --- | --- |
| `PRR-010` | Automate the deploy so both engineers use one path; add a release record | S | When the new engineer starts deploying |
| `PRR-004` | Move at least one backup copy outside the production account | S | When downtime or data loss would have contractual consequences |
| `PRR-002` | Evaluate PostgreSQL row-level security as a second layer | M | After the query helper is in place and proven |
| `PRR-006` | Written walkthrough of `src/integrations/` by the new engineer | M | Their first month, before an integration bug forces it |

Triggers here are conditions rather than dates. In practice the condition is almost always a commitment or a person — a customer promise, or someone joining or leaving — rather than a technical threshold.

## Accepted for now

| Finding | Decision | Accepted by | Revisit when |
| --- | --- | --- | --- |
| `PRR-010` | Manual four-step deployment retained. CI is a real gate and rollback has been exercised twice. Automating it would not solve a current problem. | Founder, 2026-03-16 | The new engineer starts deploying |
| — | No staging environment for now. Rollback reduces the impact of a failed release but does not test integrations, configuration, or migrations before production. | Founder, 2026-03-16 | Those pre-production checks become a recurring need, or the new engineer changes the release process |

## Needs a specialist

| Finding | Question to answer | Specialist | Suggested timing |
| --- | --- | --- | --- |
| `PRR-009` | Given a free-text field where users may enter health-related information about individuals, what applies and what should change? | Privacy professional | Before selling further into the care-sector segment |
| `PRR-001`, `PRR-002` | If the prospective customer requires proof rather than an engineering opinion, is the tenancy boundary exploitable? | Penetration tester | Only if a customer requires it |

Neither of these belongs in your own backlog as an engineering task.

## Needs more evidence before it can be planned

| Finding | Evidence needed | Who can get it | Effort |
| --- | --- | --- | --- |
| `PRR-008` | The log retention setting | Founder, in the platform console | XS |
| `PRR-009` | Whether health-related information is actually being entered | Founder, by asking the three care-sector practices | XS |

## What not to do right now

- **Do not split the application into services.** The current single application is not your constraint, and the operational overhead would slow the new engineer down rather than speed them up. Revisit only when two engineers genuinely cannot work without colliding, which is further away than it sounds.

- **Do not chase test coverage as a number.** Coverage is 41% and raising it to 80% would consume weeks and buy you little. Three or four tests on the practice-separation boundary are worth more than several hundred on formatting helpers.

- **Do not rebuild the integrations module because it is undocumented.** It works, it is not known to be defective, and rewriting code nobody understands is how you turn a documentation problem into an outage. Document it first; decide afterwards.

- **Do not build multi-region hosting or an uptime commitment for the prospective customer.** If they ask, that is a commercial negotiation with an engineering cost attached — price it before promising it. It is not a prerequisite for the conversation.

## Tracking

- Findings are tracked in [`risk-register.csv`](./risk-register.csv), which can be imported into an issue tracker or kept as-is.
- Suggested review point: 2026-04-13, checking each `Now` item against its verification method.
- A re-check of the `Now` items is available separately and is not included in this engagement.

## Note on scope

Completing this roadmap addresses the findings in this review. It does not constitute a guarantee of security, compliance, availability, or scalability, and it does not replace penetration testing, compliance work, or legal advice where those are needed. Two items above require a specialist and are not resolved by engineering effort.
