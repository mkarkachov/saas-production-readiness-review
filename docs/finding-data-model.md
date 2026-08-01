# Finding and risk data model

Every material finding uses the same fields. The point is not bureaucracy — it is that a reader can always tell what was seen, what the reviewer thinks it means, how sure they are, and what to do about it.

The machine-readable version is [`schemas/risk-register.schema.json`](../schemas/risk-register.schema.json), which validates the CSV register. The tabular register and the prose findings document hold the same data; the register is for tracking, the prose is for understanding.

## Fields

| Field                 | Required | Description                                                                                                                                          |
| --------------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `finding_id`          | yes      | Stable identifier, `PRR-###`. Never reused, never renumbered once shared.                                                                            |
| `title`               | yes      | One line, under ~90 characters, describing the issue not the fix.                                                                                    |
| `status`              | yes      | Lifecycle state. See [statuses](#status).                                                                                                            |
| `review_area`         | yes      | One of the ten [review areas](#review_area).                                                                                                         |
| `observation`         | yes      | What was seen. Neutral and verifiable. No adjectives, no blame, no conclusions.                                                                      |
| `evidence_ref`        | yes      | Pointer into the [evidence log](../templates/evidence-log.md): `EV-##`, plus file and line range or artefact reference.                              |
| `interpretation`      | yes      | What the reviewer believes it means, stated as belief. Include what was _not_ verified.                                                              |
| `affected_capability` | yes      | The product or business capability at stake, in the founder's language: "customer data separation", "monthly invoicing", "onboarding new customers". |
| `likelihood`          | yes      | Qualitative. See [likelihood](#likelihood).                                                                                                          |
| `impact`              | yes      | Qualitative. See [impact](#impact).                                                                                                                  |
| `priority`            | yes      | Derived from likelihood, impact, stage, and context — then adjusted by judgement. See [priority](#priority).                                         |
| `confidence`          | yes      | How well evidence supports the finding. See [confidence](#confidence).                                                                               |
| `recommended_action`  | yes      | A specific action. "Improve security" is not an action; "compare `orgId` against the session claim in the export handler" is.                        |
| `timing`              | yes      | `Now`, `Next`, or `Later`. See [timing](#timing).                                                                                                    |
| `effort`              | yes      | Broad relative size. See [effort](#effort).                                                                                                          |
| `owner`               | yes      | Who will do it. `TBD-founder`, `TBD-engineer`, `TBD-specialist`, or a name. Placeholder is acceptable; blank is not.                                 |
| `verification`        | yes      | How anyone can confirm the fix worked. A test, a query, a log check, a reproducible manual step.                                                     |
| `limitations`         | yes      | What remains unknown. Use `None identified` if genuinely nothing — but think first.                                                                  |

## Allowed values

### `status`

| Value                   | Meaning                                                                                                      |
| ----------------------- | ------------------------------------------------------------------------------------------------------------ |
| `Open`                  | Identified, not yet addressed.                                                                               |
| `In progress`           | Work started, not verified complete.                                                                         |
| `Resolved`              | Fixed and verified by the stated verification method.                                                        |
| `Accepted risk`         | The team consciously chose to live with it. Record who accepted it and why.                                  |
| `Insufficient evidence` | Cannot be assessed with the evidence available. Carries a recommendation for what evidence would resolve it. |
| `Out of scope`          | Noticed but outside the agreed scope. Recorded so it is not lost.                                            |

`Accepted risk` and `Insufficient evidence` are first-class outcomes. A register containing only `Open` items usually means the reviewer was not paying attention to context.

### `review_area`

`Architecture`, `Codebase maintainability`, `Authentication and authorization`, `Data and privacy baseline`, `Reliability and recovery`, `Observability and operations`, `Testing and release confidence`, `Cloud and third-party costs`, `Documentation and handover`, `AI-assisted development`.

Pick the area where the _fix_ lives, not where the symptom appeared. Cross-reference in the prose if it spans areas.

### `likelihood`

Qualitative, over roughly the next six to twelve months at the product's current trajectory.

| Value            | Rough meaning                                                                                                     |
| ---------------- | ----------------------------------------------------------------------------------------------------------------- |
| `Rare`           | Would need an unusual combination of circumstances.                                                               |
| `Unlikely`       | Plausible but not expected on the current path.                                                                   |
| `Possible`       | Could reasonably happen; no strong control preventing it.                                                         |
| `Likely`         | Expected unless something changes.                                                                                |
| `Almost certain` | Already happening, or will as soon as a known condition is met (a customer signs, load doubles, a person leaves). |

Deliberately no percentages. A number implies a base rate nobody has.

### `impact`

Consequence if it happens, in business terms — not technical severity.

| Value        | Rough meaning                                                                                                                    |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| `Negligible` | Internal friction only. Nobody outside the team notices.                                                                         |
| `Minor`      | Small user-visible annoyance or a few hours of internal work.                                                                    |
| `Moderate`   | Degraded service, recoverable data issue, meaningful unplanned work, one unhappy customer.                                       |
| `Major`      | Multiple customers affected, contractual exposure, prolonged outage, substantive data problem.                                   |
| `Severe`     | Existential or near-existential: customer data exposure, unrecoverable data loss, loss of the product's core commercial promise. |

### `priority`

| Value           | Meaning                                                                                                            |
| --------------- | ------------------------------------------------------------------------------------------------------------------ |
| `Critical`      | Address before the next release or commercial commitment.                                                          |
| `High`          | Address in the current planning cycle.                                                                             |
| `Medium`        | Should be scheduled; not urgent.                                                                                   |
| `Low`           | Worth knowing; act when convenient or when it becomes cheaper.                                                     |
| `Informational` | No action needed. Includes areas found to be in good shape — worth recording so the founder knows what is working. |

Priority starts from likelihood × impact, then a reviewer adjusts it for stage, reversibility, the founder's imminent decisions, and how cheap the fix is. **The adjustment must be explained in the finding.** An unexplained override is indistinguishable from a mistake.

### `confidence`

| Value    | Meaning                                                            |
| -------- | ------------------------------------------------------------------ |
| `High`   | Directly observed and reproducible by anyone with the same access. |
| `Medium` | Strongly supported, with one inferred link in the chain.           |
| `Low`    | Partial evidence, single verbal account, or an incomplete picture. |

Confidence describes the _evidence_, not the reviewer's feelings. A `Severe` impact finding at `Low` confidence is a legitimate and important thing to report — its recommendation is usually "get the evidence", not "spend three weeks rebuilding".

### `timing`

| Value   | Horizon          | Test for inclusion                                                            |
| ------- | ---------------- | ----------------------------------------------------------------------------- |
| `Now`   | Days to ~2 weeks | Would you be uncomfortable signing a new customer, or shipping, without this? |
| `Next`  | ~1 to 3 months   | Blocks a known upcoming step: hiring, launch, a scale threshold.              |
| `Later` | Beyond 3 months  | Real, but deferring it is a reasonable use of a small team's time.            |

Keep `Now` short. A `Now` list of fifteen items is not a plan; it is a way of guaranteeing nothing gets done. Three to five is usually the honest maximum for a small team.

### `effort`

Broad ranges, not estimates. They exist to help a founder judge whether something is a morning or a quarter.

| Value | Rough size                                          |
| ----- | --------------------------------------------------- |
| `XS`  | Under half a day.                                   |
| `S`   | Roughly 1–2 days.                                   |
| `M`   | Roughly 3–10 days.                                  |
| `L`   | Several weeks.                                      |
| `XL`  | A month or more, or needs its own scoping exercise. |

If a fix cannot be sized without design work, use `XL` and make the design work the recommendation.

## CSV conventions

- UTF-8, comma-delimited, `LF` line endings, one header row.
- Column order matches the field table above.
- Quote any value containing a comma, quote, or newline; escape embedded quotes by doubling them.
- Keep free-text fields to one or two sentences. Detail belongs in the findings document.
- Never put credentials, tokens, personal data, customer names, or real hostnames in the register.

## Worked example

Fields for one finding, in prose form:

- **finding_id** `PRR-004`
- **title** Nightly database backups are configured but have never been restored
- **status** `Open`
- **review_area** `Reliability and recovery`
- **observation** The managed database has automated daily snapshots with 7-day retention enabled. No restore has been performed; no restore procedure exists in the repository or the team's notes.
- **evidence_ref** `EV-06`; infrastructure console screenshot (redacted), founder interview 2026-03-12
- **interpretation** Backups likely exist, but an untested restore is an unverified assumption. Restore time and post-restore data integrity are both unknown. I did not attempt a restore.
- **affected_capability** Ability to recover customer workflow data after an incident
- **likelihood** `Possible`
- **impact** `Major`
- **priority** `High`
- **confidence** `High`
- **recommended_action** Restore the most recent snapshot into a scratch environment, record elapsed time, and verify row counts on the three largest tables. Write the steps down.
- **timing** `Now`
- **effort** `S`
- **owner** `TBD-founder`
- **verification** A dated restore log exists showing elapsed time and the integrity checks that were run.
- **limitations** Retention adequacy depends on customer commitments that were not reviewed.

Note what the example does _not_ do: it does not say "backups are broken" (not observed), and it does not say "you are safe" (not verified). It says what is known and what to do to close the gap.
