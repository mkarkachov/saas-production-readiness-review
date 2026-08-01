# Prioritisation model

A review that ranks everything as important has ranked nothing. This document describes how findings become an ordered plan a small team can actually execute.

## Inputs

Six inputs, applied in this order:

1. **Likelihood** — will this happen on the current trajectory? ([values](./finding-data-model.md#likelihood))
2. **Impact** — what does it cost the business if it does? ([values](./finding-data-model.md#impact))
3. **Product stage** — is this a gap or a reasonable stage-appropriate tradeoff?
4. **Reversibility** — can the decision be undone later, and does the cost of fixing it grow over time?
5. **Effort** — is this a morning or a quarter?
6. **Imminent decisions** — what is the founder about to do? Launch, hire, sign an enterprise customer, raise money, take a holiday?

## Step 1: initial severity

Start with likelihood and impact. This grid produces a *starting* priority, not a final one.

| | Negligible | Minor | Moderate | Major | Severe |
| --- | --- | --- | --- | --- | --- |
| **Almost certain** | Low | Medium | High | Critical | Critical |
| **Likely** | Low | Medium | High | High | Critical |
| **Possible** | Low | Low | Medium | High | High |
| **Unlikely** | Informational | Low | Low | Medium | High |
| **Rare** | Informational | Informational | Low | Low | Medium |

## Step 2: adjust with judgement

The grid does not know anything about the business. Adjustments are expected — and every adjustment must be written into the finding's interpretation. Common, legitimate ones:

**Raise priority when:**

- the cost of fixing grows quickly with time (data model choices, tenancy boundaries, anything that will be depended upon);
- the fix is nearly free (`XS` effort, real impact — just do it);
- it blocks a decision the founder is making within weeks;
- the failure mode is silent, so nobody would notice until it is expensive;
- the damage is irreversible (data loss, data exposure, a deleted audit trail).

**Lower priority when:**

- the product has almost no users, and the failure needs load or concurrency to occur;
- a manual process is currently an adequate control, and the team is small enough for it to keep working;
- the affected code is likely to be replaced anyway as part of already-planned work;
- the fix depends on a product decision that has not been made — sequence it after the decision.

**Never lower priority because:**

- the fix would be awkward or embarrassing to explain;
- the founder does not want to hear it;
- the finding came from a low-confidence observation. Low confidence changes the *recommendation* (get evidence) — not the priority of the underlying risk.

## Step 3: timing

Priority says how much it matters. Timing says when to do it, and it is constrained by the team's actual capacity.

- **`Now`** — days to two weeks. The honest test: *would you be uncomfortable onboarding a new customer, or shipping, without this?* Keep it to three to five items for a one- or two-person team. A twenty-item `Now` list is a way of ensuring none of it happens.
- **`Next`** — one to three months. Tied to a known upcoming step: launch, first engineering hire, a scale threshold, a customer security questionnaire.
- **`Later`** — beyond three months, or triggered by a condition rather than a date ("when the second engineer joins", "when monthly active organisations pass 200"). Condition-triggered items are often more useful than date-based ones, because early-stage timelines move.

A `Critical` priority item is almost always `Now`. A `Medium` item can be `Now` if it is `XS` effort and shares context with something already being done — batching is a legitimate reason to pull work forward.

## Sequencing within a horizon

Order by:

1. **Blast-radius reduction first.** Stop the bleeding before improving structure. Turn off the accidental public bucket before refactoring the storage layer.
2. **Enablers before dependants.** If nothing is observable, you will not be able to tell whether the other fixes worked. Basic error visibility usually comes early.
3. **Cheap and certain before expensive and uncertain.** Early wins build trust and reduce the surface for later work.
4. **Anything that gets harder with time.** Tenancy boundaries, primary key choices, audit trails.

## Why there is no single score

A numeric score can help sort a register. It cannot carry judgement, and it invites three specific failures:

- **False precision** — `7.4` implies measurement where there is estimation.
- **Gaming** — once a number is a target, inputs get tuned until the number looks acceptable.
- **Lost reasoning** — the number survives; the argument that produced it does not.

So: a derived sort order is fine. A headline "Readiness Score: 68/100" is not, and this toolkit does not produce one. If a founder asks for a single number, the honest answer is a sentence — "you have two things to fix before you sign an enterprise customer, and a maintainability problem that will slow your first hire" — which is more actionable than any score.

## Stage-appropriate tradeoffs

Some things that would be findings at scale are correct decisions early. Recognising them is a core reviewer skill, and recording them as `Accepted risk` or `Informational` tells the founder what *not* to worry about.

| Situation | Reasonable early | Becomes a problem when |
| --- | --- | --- |
| Manual deploys by one person | Yes, if repeatable and documented | A second person deploys, or releases become frequent |
| No staging environment | Sometimes, with feature flags and fast rollback | Paying customers can see a broken release |
| Monolithic codebase | Almost always yes | Team boundaries genuinely need independent deploys |
| Tests only on core flows | Yes | Regressions start reaching customers, or refactoring stalls |
| Single region, single instance | Yes | An availability commitment is made to a customer |
| Founder is the on-call rota | Yes | Customers expect defined response times, or the founder needs a holiday |
| Some manual data fixes via a console | Yes, if logged | The person doing it is not the only one with access, or volume grows |

Note the pattern: the trigger is almost always a *commitment* or a *person*, not a technical threshold.

## Presenting priorities to a founder

Three rules:

1. **Lead with the decision, not the finding.** "Before you sign that customer, fix these two things."
2. **Give the cost of inaction, not just the cost of action.** Founders can weigh two numbers; they cannot weigh one.
3. **Name what is fine.** A report with no good news is not credible, and it makes it harder to believe the bad news.
