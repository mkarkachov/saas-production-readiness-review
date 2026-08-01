# Engagement workflow

A practical sequence for running a review from first conversation to closure. Timings assume a solo reviewer and a small product; adjust freely.

The workflow exists so that nothing important is decided implicitly — especially scope, access, and what the founder will get at the end.

## Overview

```mermaid
flowchart TD
    A[Intake conversation] --> B[Context questionnaire]
    B --> C[Scope agreement]
    C --> D[Access provisioning<br/>read-only, least privilege]
    D --> E[Evidence collection<br/>and logging]
    E --> F[Area-by-area review]
    F --> G{Enough evidence?}
    G -- no --> H[Request more<br/>or record as insufficient]
    H --> F
    G -- yes --> I[Synthesis and prioritisation]
    I --> J[Executive summary<br/>+ technical findings]
    J --> K[Walkthrough with founder]
    K --> L[Roadmap adjustment<br/>with commercial context]
    L --> M[Access revocation<br/>and evidence deletion]
    M --> N[Optional re-check<br/>after remediation]
```

## Step 1 — Intake conversation (30–45 min)

Goals: understand the trigger, decide whether a review is the right thing, and check for anything that should be handled by a specialist instead.

Ask:

- What happened that made you look for this now?
- What decision are you trying to make?
- Who built it, and who maintains it today?
- Are there users? Are they paying?
- Is there a deadline?

Disqualifying or redirecting signals:

- They need a penetration test for a customer questionnaire → refer to a specialist. A review can help them prepare, but it is not the deliverable they need.
- They need SOC 2 or HIPAA attestation → refer. Explain the difference plainly.
- There is a live incident or a suspected breach → incident response first. A readiness review is the wrong activity during a fire.
- They want a second opinion to use against a contractor in a dispute → be explicit that findings describe the system, not a person's competence, and will not be written to support a legal position.

State the boundaries here, verbally, before any paperwork: no penetration testing, no compliance opinion, no production write or customer-data access by default, no guarantees. Founders remember the first conversation better than a document.

## Step 2 — Context questionnaire (async, founder fills in)

Send [the founder questionnaire](./founder-questionnaire.md). Ask them to answer roughly and quickly rather than perfectly — "I don't know" is a useful answer, and a pattern of "I don't know" answers is itself a finding.

Read the answers before scoping. Half of the scoping decisions are already implied by them.

## Step 3 — Scope agreement (written)

Fill in [the scope template](../templates/review-scope.md) and get explicit confirmation. It records systems in scope, exclusions, access, assumptions, deliverables, timeline, evidence retention, and confidentiality.

Two things to be firm about:

- **Exclusions are not negotiable downward mid-engagement.** If penetration testing was excluded, it stays excluded; it does not become "a quick check" because it came up in conversation.
- **Depth is a trade.** Decide together whether the box buys breadth or depth, and write the choice down. This prevents "you didn't look at X" at delivery.

## Step 4 — Access provisioning

Follow [evidence handling](./evidence-handling.md). Practical notes:

- Ask for access to be granted to a named account, not shared.
- Confirm what was granted and check it matches what was agreed — over-provisioning is common and should be reduced, not quietly used.
- Note the date access was granted; you will need it for revocation.
- Start the [evidence log](../templates/evidence-log.md) at this point, not later.

## Step 5 — Evidence collection

Collect before concluding. Resist the urge to start writing findings during the first hour of reading code — early impressions are usually about style, and style is rarely the actual risk.

A reasonable order:

1. Read the questionnaire answers and any existing documentation.
2. Take the guided product walkthrough. Understand what the product *does* commercially.
3. Map the repository structure, dependencies, and CI configuration.
4. Trace one complete user flow end to end — signup through the core action. This single exercise surfaces more than any checklist.
5. Look at infrastructure, backups, and third-party services.
6. Review costs.

## Step 6 — Area-by-area review

Work through the in-scope [review areas](./review-areas/). For each: read the area document's checks, gather observations, cite evidence, and stop when evidence runs out.

Keep raw observations separate from findings. Many observations merge, and some turn out to be nothing once the product context is understood.

When evidence runs out, choose deliberately:

- request more evidence, if it is cheap and material;
- record the item as `Insufficient evidence` with a note on what would resolve it;
- record it as `Out of scope`.

Do not fill the gap with an assumption presented as a conclusion.

## Step 7 — Synthesis and prioritisation

- Convert observations into findings using [the data model](./finding-data-model.md).
- Merge duplicates. Three symptoms of one missing authorisation layer are one finding, not three.
- Apply [the prioritisation model](./prioritization-model.md).
- Sanity-check the shape: if everything is `Critical`, or nothing is, re-examine. Also check that at least one finding says something is in good condition — if none does, either the review missed something or the reviewer is pattern-matching for problems.
- Validate the register: `node scripts/validate-risk-register.mjs <file>`.

## Step 8 — Reporting

Write the technical findings first, then the executive summary from them. Writing the summary first tends to produce conclusions the evidence does not support.

Deliverables:

- [Executive summary](../templates/executive-summary.md) — for the founder. Plain English, decision-oriented, one to two pages.
- [Technical findings](../templates/technical-findings.md) — for an engineer. Evidence, interpretation, verification.
- [Risk register](../templates/risk-register.csv) — for tracking.
- [Remediation roadmap](../templates/remediation-roadmap.md) — for sequencing.

Consistency check before sending: every claim in the summary traces to a finding; every finding traces to evidence; no confidence level is softer in the appendix than the summary implies.

## Step 9 — Walkthrough (60–90 min)

Present the summary, not the appendix. Structure:

1. What the product does well, honestly.
2. The two or three things that matter most, and the decision each one affects.
3. The rest, briefly.
4. What was not examined, and what needs a specialist.
5. Questions.

Expect priorities to change. New commercial context — a launch date, a pending contract, a co-founder leaving — legitimately reorders the plan. Update the roadmap afterwards and record why it changed.

## Step 10 — Closure

- Revoke your own access. Ask the founder to confirm it is revoked.
- Delete evidence per the retention period in the scope document.
- Confirm deletion in writing, listing anything retained.
- Note explicitly that resolving the findings has not been verified — only that they were reported.

## Optional — Re-check

A short follow-up 4 to 8 weeks later, using each finding's `verification` field. Cheaper than a second review and far more useful, because it tests whether the recommendations were actionable in practice. It also tends to reveal which recommendations were written too vaguely to act on — useful feedback for the reviewer.
