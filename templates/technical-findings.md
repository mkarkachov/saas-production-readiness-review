<!--
TEMPLATE: Technical findings

Audience: a senior engineer who must verify and act on this. They should be able
to find every claim in the code themselves.

Rules for this document:
- Keep the five layers separate in every finding: observation, evidence,
  interpretation, risk, recommendation. See docs/methodology.md.
- Observation contains no adjectives and no conclusions.
- Interpretation states what was NOT verified.
- Every finding cites an EV-## identifier from the evidence log.
- No credentials, secrets, personal data, or customer names anywhere.
- Write this BEFORE the executive summary.

Copy the finding block for each finding. Delete all HTML comments.
-->

# Production readiness review — technical findings

**Product:** \<Name\>
**Reviewer:** \<Name\>
**Date:** \<YYYY-MM-DD\>
**Scope reference:** \<link or version\>
**Evidence log:** \<link\>

## How to read this document

Each finding separates what was **observed** from what the reviewer
**interprets**, and records a **confidence** level describing how well the
evidence supports it:

- `High` — directly observed and reproducible by anyone with the same access.
- `Medium` — strongly supported, with one inferred link in the chain.
- `Low` — partial evidence, a single verbal account, or an incomplete picture.

Field definitions and allowed values are in
[`docs/finding-data-model.md`](../docs/finding-data-model.md).

**This review did not test exploitability.** Where a finding describes a
security-relevant pattern, it means the pattern was observed in code or
configuration — not that an attack was performed or that exploitation was
proven.

## Scope recap

**Examined:** \<systems, repositories, environments\>

**Not examined:** \<explicit exclusions\>

**Access used:** \<read-only repository, viewer console, etc.\>

**Assumptions relied upon:**

1. \<assumption\>
2. \<assumption\>

## Findings summary

| ID | Title | Area | Priority | Confidence | Timing | Effort |
| --- | --- | --- | --- | --- | --- | --- |
| PRR-001 | \<title\> | \<area\> | \<priority\> | \<confidence\> | \<Now/Next/Later\> | \<size\> |

---

## PRR-001 — \<Title describing the issue, not the fix\>

| | |
| --- | --- |
| **Status** | \<Open / In progress / Resolved / Accepted risk / Insufficient evidence / Out of scope\> |
| **Review area** | \<one of the ten areas\> |
| **Priority** | \<Critical / High / Medium / Low / Informational\> |
| **Likelihood** | \<Rare / Unlikely / Possible / Likely / Almost certain\> |
| **Impact** | \<Negligible / Minor / Moderate / Major / Severe\> |
| **Confidence** | \<High / Medium / Low\> |
| **Timing** | \<Now / Next / Later\> |
| **Effort** | \<XS / S / M / L / XL\> |
| **Owner** | \<TBD-founder / TBD-engineer / TBD-specialist / name\> |
| **Affected capability** | \<in the founder's language\> |

### Observation

<!-- Only what was seen. Neutral, verifiable, no adjectives, no blame. Include
file paths and line ranges. Someone with the same access should be able to look
at exactly what you looked at. -->

\<Example: `src/api/export.ts:41–58` reads the organisation identifier from
`req.query.orgId` and passes it to `buildExportQuery()`. The authenticated
user's organisation is available on `req.session.orgId`. The two values are not
compared in this handler or in any middleware applied to this route.\>

### Evidence

<!-- EV-## references, plus specific locations. -->

- `EV-01` — \<repository at commit `abc1234`, file and line range\>
- `EV-02` — \<founder interview, YYYY-MM-DD\>

### Interpretation

<!-- What you believe it means, stated as belief. Say explicitly what was not
verified. Do not present an inference as an observation. -->

\<Example: based on code review, an authenticated user of one organisation
appears able to retrieve another organisation's export by supplying a different
identifier. I did not test this at runtime, and I did not review platform-level
protections that might interfere. Confirming exploitability would require
testing outside this review's scope.\>

### Risk

<!-- Consequence in product and business terms. Explain any priority adjustment
made against the likelihood/impact grid — an unexplained override is
indistinguishable from a mistake. -->

\<Example: cross-tenant data exposure. For a B2B product whose buyers ask about
data separation, the consequence extends beyond the technical issue to customer
trust and disclosure obligations. Priority raised above the grid position
because the fix is small and the damage would be irreversible.\>

### Recommended action

<!-- Specific. An engineer should be able to start work from this. Include the
tactical fix and, where relevant, the structural one. -->

1. \<Immediate: compare `req.query.orgId` with `req.session.orgId` and reject on mismatch.\>
2. \<Structural: route reads through a scoped query helper that requires an organisation argument, so omission fails at build or startup rather than silently.\>

### Verification

<!-- How anyone confirms it is fixed. A test, a query, a log check, a
reproducible manual step. This field is what makes a re-check cheap. -->

\<Example: an automated test asserting that a request from organisation A for
organisation B's export returns `403`. Test passes in CI.\>

### Limitations

<!-- What remains unknown. -->

\<Example: only the routes in `src/api/` were reviewed. Any additional entry
points — internal tooling, scheduled exports — were not in the evidence
provided.\>

### References

- \<authoritative reference, if relevant\>

---

<!-- Repeat the block above for each finding. -->

## PRR-002 — \<Title\>

\<...\>

---

## Areas found to be in reasonable condition

<!-- Record these as Informational findings with the same structure, or
summarise here. Either way, do not omit them — a report with no good news is
less credible, and the founder needs to know what not to spend money on. -->

- **\<Area\>** — \<what was checked and why it is adequate for this stage\>. \<PRR-00N\>

## Review limitations

<!-- Aggregate limitations. An empty section here means the work is probably
incomplete. -->

- \<Evidence requested but not provided.\>
- \<Systems named in scope but not reachable.\>
- \<Behaviour verifiable only in production.\>
- \<Areas skipped for time, with the reason.\>
- \<Reliance on verbal accounts without corroborating artefacts.\>

## Specialist referrals

| Topic | Why | Suggested specialist |
| --- | --- | --- |
| \<topic\> | \<the specific question that needs answering\> | \<penetration tester / privacy counsel / platform specialist\> |
