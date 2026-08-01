<!--
TEMPLATE: Remediation roadmap

Audience: the founder and whoever will do the work. This is the document that
turns findings into a plan.

Rules for this document:
- Keep Now short. Three to five items for a one- or two-person team. A twenty-item
  Now list is a way of guaranteeing none of it happens.
- Sequence with reasons, not just priority order. See docs/prioritization-model.md.
- Prefer condition-based triggers over dates for Later items — early-stage
  timelines move, conditions do not.
- State what the team should NOT do. Protecting attention is part of the job.

Delete all HTML comments before sharing.
-->

# Remediation roadmap — <Product name>

**Prepared for:** \<Founder name\>
**Reviewer:** \<Name\>
**Date:** \<YYYY-MM-DD\>
**Findings reference:** \<link to technical findings\>

## Assumptions behind this plan

<!-- Capacity is the binding constraint. Say what you assumed, because the plan
is wrong if the assumption is wrong. -->

- Available capacity: \<e.g. one developer at roughly two days per week\>
- Upcoming commitments: \<e.g. first engineering hire starting in six weeks\>
- Fixed dates: \<e.g. pilot customer onboarding on YYYY-MM-DD\>

If any of these change, the sequence should be revisited.

## Now — next 2 weeks

<!-- Include only what you would be uncomfortable shipping or onboarding a
customer without. Order matters: blast-radius reduction first, then enablers,
then cheap and certain wins. -->

| # | Finding | Action | Effort | Owner | Done when |
| --- | --- | --- | --- | --- | --- |
| 1 | \<PRR-001\> | \<specific action\> | \<XS/S/M\> | \<owner\> | \<verification\> |
| 2 | \<PRR-00N\> | \<specific action\> | \<...\> | \<...\> | \<...\> |

**Why this order:** \<one or two sentences. Example: item 1 is a possible data
exposure and takes an hour, so it goes first. Item 2 is error tracking, which
comes early because without it you cannot tell whether anything else worked.\>

**Total effort:** \<roughly N days\>

## Next — 1 to 3 months

<!-- Tied to a known upcoming step. Name the step. -->

| # | Finding | Action | Effort | Owner | Trigger |
| --- | --- | --- | --- | --- | --- |
| 1 | \<PRR-00N\> | \<action\> | \<...\> | \<...\> | \<e.g. before the new engineer starts\> |

**Why now and not sooner:** \<reason\>

**Total effort:** \<roughly N days\>

## Later — beyond 3 months or condition-triggered

<!-- Condition triggers are usually more useful than dates. Note that the
trigger is almost always a commitment or a person, not a technical threshold. -->

| Finding | Action | Effort | Trigger |
| --- | --- | --- | --- |
| \<PRR-00N\> | \<action\> | \<...\> | \<e.g. when a second engineer joins / when active organisations pass 200 / if a customer requires an uptime commitment\> |

## Accepted for now

<!-- Findings the team consciously decided to live with. Record who accepted and
why — this protects everyone later, and it is a legitimate outcome. -->

| Finding | Decision | Accepted by | Revisit when |
| --- | --- | --- | --- |
| \<PRR-00N\> | \<what was accepted and the reasoning\> | \<name, date\> | \<condition\> |

## Needs a specialist

<!-- Do not put these in the founder's own backlog as if they were engineering
tasks. -->

| Finding | Question to answer | Specialist | Suggested timing |
| --- | --- | --- | --- |
| \<PRR-00N\> | \<the specific question\> | \<penetration tester / privacy counsel / platform specialist\> | \<when and why\> |

## Needs more evidence before it can be planned

| Finding | Evidence needed | Who can get it | Effort |
| --- | --- | --- | --- |
| \<PRR-00N\> | \<what would resolve it\> | \<founder / hosting provider\> | \<XS\> |

## What not to do right now

<!-- Explicit and valuable. Founders are pushed toward expensive work by people
with opinions; a written "not yet, and here is why" is useful protection. -->

- **\<Thing not to do\>** — \<why it is not the right use of the next month, and what would change that\>.

  \<Example: do not split the application into services. The current structure is
  not the constraint, and the operational overhead would slow the next hire down
  rather than speed them up. Revisit if two engineers genuinely cannot work
  without colliding.\>

## Tracking

<!-- Make the follow-up concrete. Vague follow-ups do not happen. -->

- Findings are tracked in \<risk register file / issue tracker\>.
- Suggested review point: \<date\>, checking each `Now` item against its verification method.
- A re-check of the `Now` items is \<included / available separately / not included\>.

## Note on scope

Completing this roadmap addresses the findings in this review. It does not
constitute a guarantee of security, compliance, availability, or scalability,
and it does not replace penetration testing, compliance work, or legal advice
where those are needed.
