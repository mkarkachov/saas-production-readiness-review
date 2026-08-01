# Review methodology

This document describes how a production readiness review is conducted end to end. It is written for the reviewer, but a founder can read it to understand what will happen and why.

The method has one governing idea: **a review is only as good as the evidence behind it, and only as useful as the decisions it enables.** Everything below serves those two constraints.

## What this method is trying to answer

Not "is this codebase good?" — that question has no stable answer. The useful questions are:

1. What would break first if this product doubled its usage next month?
2. What decisions is the founder about to make, and what technical facts should inform them?
3. Which problems are genuinely urgent, and which are normal for this stage?
4. Where does the reviewer lack evidence, and what would it take to get it?

A review that answers those four questions is more valuable than one that produces two hundred checklist items.

## Stage awareness

Early-stage software is supposed to have gaps. A pre-revenue MVP with three users does not need multi-region failover, and telling the founder otherwise wastes their money.

The reviewer assesses **fitness for the current and next stage**, using a rough model:

| Stage | Typical situation | What matters most |
| --- | --- | --- |
| Prototype | Proving the idea, few or no external users | Can it be changed quickly? Is anything irreversible? |
| Early MVP | First paying or pilot users, single developer or small team | Auth correctness, data loss prevention, basic visibility |
| Post-launch | Real customers depend on it, revenue exists | Recovery, release safety, on-call reality, cost control |
| Scaling | Growing team, growing load | Maintainability, boundaries, test confidence, handover quality |

A finding is judged against the stage the product is in *and* the stage it is heading toward. "This is fine now but blocks hiring a second engineer" is a legitimate and often valuable conclusion.

## The five-layer separation

Most weak technical reports fail because they blur these layers. Keep them explicit and separate in every finding:

1. **Observation** — what was actually seen. Verifiable, neutral, no adjectives.
   *"The `/api/export` handler reads `req.query.orgId` and passes it to the query without comparing it to the authenticated session's organisation."*
2. **Evidence reference** — where it was seen, so someone else can find it again.
   *"Repository read access, `src/api/export.ts` lines 40–58, reviewed 2026-03-11."*
3. **Interpretation** — what the reviewer believes it means, stated as belief.
   *"Any authenticated user appears able to request another organisation's export. I did not confirm this at runtime."*
4. **Risk** — the consequence in product or business terms, with likelihood and impact.
   *"Cross-tenant data exposure. High impact for a B2B product whose buyers ask about data separation."*
5. **Recommendation** — a specific action, its timing, effort, and how to verify it worked.

If a reviewer cannot write layer 1 without adjectives, they probably do not have enough evidence yet.

## Evidence depth rule

**Review only to the depth the evidence supports.** Never describe an unverified inference as a fact.

Each finding records a confidence level:

| Confidence | Meaning |
| --- | --- |
| `High` | Directly observed in code, configuration, or a demonstrated behaviour; reproducible by someone with the same access. |
| `Medium` | Strongly implied by evidence, but one link in the chain is inferred rather than seen. |
| `Low` | Based on partial evidence, a single verbal statement, or an incomplete picture. Needs follow-up before acting on it at cost. |

Low confidence is not a failure. Publishing a low-confidence finding *labelled as such* is more honest and more useful than silently omitting it or overstating it. What is unacceptable is presenting `Low` as `High`.

When evidence is missing, that itself becomes a finding: see the `Insufficient evidence` status in [the finding data model](./finding-data-model.md).

## Phases

### Phase 0 — Context and trigger

Before any technology is examined, establish why the review is happening now. Reviews triggered by "we are about to hire an engineer" produce different priorities than "a customer asked us a security questionnaire" or "our hosting bill tripled".

Use [the founder questionnaire](./founder-questionnaire.md). Capture the product's purpose, users, stage, team history, and the decision the founder is trying to make. Record the answers; several will become assumptions the report depends on.

### Phase 1 — Scope agreement

Write down, and have the founder confirm:

- systems and repositories in scope;
- what is explicitly out of scope;
- access being granted (see [evidence handling](./evidence-handling.md));
- exclusions that are non-negotiable (no penetration testing, no production write access, no legal or compliance opinion);
- assumptions the review will rely on;
- what the deliverables will be.

Use [the scope template](../templates/review-scope.md). An unscoped review expands until it satisfies nobody.

### Phase 2 — Evidence collection

Gather artefacts before forming opinions. Typical sources: read-only repository access, dependency manifests, CI configuration, infrastructure definitions, a guided product walkthrough, redacted architecture notes, redacted billing summaries, and a conversation with whoever built the system.

Log everything in [the evidence log](../templates/evidence-log.md). The log is what makes findings traceable and what protects both parties later.

### Phase 3 — Area review

Work through the [review areas](./review-areas/) that the scope selected. Not every area applies to every product; skipping an area deliberately and saying so is better than covering it superficially.

For each area, the reviewer produces raw observations — not yet prioritised, not yet worded for a founder.

### Phase 4 — Synthesis and prioritisation

Convert observations into findings using [the finding data model](./finding-data-model.md), then rank them with [the prioritisation model](./prioritization-model.md) into `Now`, `Next`, and `Later`.

This is where judgement happens. Two findings with identical severity labels can have very different urgency depending on whether the product has users, whether the data is recoverable, and whether the founder is about to change the team.

### Phase 5 — Reporting

Produce two artefacts for two audiences:

- an [executive summary](../templates/executive-summary.md) a non-technical founder can act on, in plain English;
- [technical findings](../templates/technical-findings.md) a senior engineer can verify and implement, with evidence and verification steps.

Plus a [risk register](../templates/risk-register.csv) for tracking and a [remediation roadmap](../templates/remediation-roadmap.md) for sequencing.

The summary must never contradict the appendix. If the appendix says confidence is `Low`, the summary says so in plain words.

### Phase 6 — Walkthrough and handover

Talk the founder through the findings. Expect the priorities to shift once commercial context lands — a launch date or a pending customer commitment legitimately changes what `Now` means. Record any changes and the reasoning.

Close by naming the boundaries: what was not examined, what needs a specialist, and what should be re-checked after remediation.

## Specialist referral

The reviewer's job includes knowing when to stop. Recommend a specialist when the situation calls for:

- **Penetration testing** — adversarial exploitation testing of a running system.
- **Regulated compliance** — SOC 2, ISO 27001, HIPAA, PCI DSS readiness or audit.
- **Privacy and data protection law** — GDPR lawful basis, cross-border transfers, DPAs, breach notification duties.
- **Specialised platform engineering** — deep Kubernetes, database internals, ML infrastructure, high-volume streaming.
- **Formal technical due diligence** — investor-facing diligence with its own standards and liability profile.

Referral is a finding, with a recommendation and a rationale, not a footnote.

## What this method deliberately does not do

- It does not produce a numeric "readiness score" as its headline output. Sorting aids are fine; a single number that hides disagreement is not. See [prioritisation](./prioritization-model.md#why-there-is-no-single-score).
- It does not certify anything. See [scope and limitations](./scope-and-limitations.md).
- It does not test exploitability. Security content here is baseline engineering review material.
- It does not judge people. AI-assisted and contractor-built systems have recognisable patterns; describing a pattern is useful, editorialising about the builder is not. See [AI-assisted development](./review-areas/ai-assisted-development.md).

## References

- [NIST SP 800-115, Technical Guide to Information Security Testing and Assessment](https://csrc.nist.gov/pubs/sp/800/115/final) — useful for the distinction between review, testing, and assessment.
- [OWASP Application Security Verification Standard](https://owasp.org/www-project-application-security-verification-standard/) — a levelled reference for how deep security verification can go; this toolkit stays at the shallow end by design.
- [Google SRE Book](https://sre.google/books/) — vocabulary for reliability discussions, to be applied proportionately at early stage.
