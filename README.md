# SaaS Production Readiness Review Toolkit

A practical toolkit for reviewing whether an early-stage SaaS product is in good enough technical shape for what its founder is about to do next — launch, hire, sign a bigger customer, or hand it over.

If your product works, has users, and was built quickly — by you with an AI assistant, by a contractor, or by a small team — this is a structure for finding out what is actually risky, what is normal for your stage, and what to fix first.

## Who this is for

- **Founders with a working MVP** who want to know what condition their product is in before making a commitment.
- **Small product teams** preparing for launch, growth, a first engineering hire, a handover, or investor questions.
- **Engineers** who need a reusable review structure rather than inventing one per engagement.
- **Agencies and contractors** who want a neutral readiness and handover checklist to work against.

### Trigger moments where a review earns its cost

- You are about to hire your first engineer and want to know what they will find.
- A larger customer has sent a security questionnaire you cannot answer.
- You are taking over a product from a contractor or agency.
- Your hosting bill went up and nobody can explain why.
- You are launching publicly and want to know what breaks first.
- Something broke, you fixed it, and you want to know what else looks like that.
- An investor has started asking technical questions.

## What the review covers

Ten areas, examined only as deeply as the available evidence supports. A real review goes deep on three or four and touches the rest.

| Area | The question it answers |
| --- | --- |
| [Architecture](./docs/review-areas/architecture.md) | Does the shape of the system match what the product needs next? |
| [Codebase maintainability](./docs/review-areas/codebase-maintainability.md) | How expensive is the next change? |
| [Authentication and authorization](./docs/review-areas/authentication-and-authorization.md) | Can users only reach what they should? |
| [Data and privacy baseline](./docs/review-areas/data-and-privacy-baseline.md) | Where is the data, who can reach it, can it be recovered and deleted? |
| [Reliability and recovery](./docs/review-areas/reliability-and-recovery.md) | What happens when it breaks, and can you get back? |
| [Observability and operations](./docs/review-areas/observability-and-operations.md) | Would you know if it were broken right now? |
| [Testing and release confidence](./docs/review-areas/testing-and-release-confidence.md) | Can you ship without holding your breath? |
| [Cloud and third-party costs](./docs/review-areas/cloud-and-third-party-costs.md) | Will the bill scale with revenue or ahead of it? |
| [Documentation and handover](./docs/review-areas/documentation-and-handover.md) | What happens when a person leaves? |
| [AI-assisted development](./docs/review-areas/ai-assisted-development.md) | Are the guardrails around fast generation proportionate? |

## What it explicitly does not cover

This matters more than the list above, because the difference is routinely misunderstood.

- **Not a penetration test.** The review reads code and configuration. It does not attack anything, and it cannot prove that an observed weakness is exploitable.
- **Not a security audit or certification.** No attestation, no SOC 2, no ISO 27001, no ASVS verification.
- **Not a compliance or privacy law assessment.** It can identify that a legal question exists. It cannot answer it.
- **Not legal advice**, including on ownership of AI-generated code.
- **Not formal investor due diligence.**
- **Not a performance benchmark**, unless load testing is separately scoped.
- **No guarantees** of security, compliance, scalability, uptime, or absence of data loss. A review reduces the chance of being surprised; it does not remove risk.

Full detail in [scope and limitations](./docs/scope-and-limitations.md) and [DISCLAIMER.md](./DISCLAIMER.md).

## The review flow

```mermaid
flowchart TD
    A[Context and trigger<br/>why now, what decision] --> B[Scope and exclusions<br/>written, confirmed]
    B --> C[Read-only access<br/>least privilege]
    C --> D[Evidence collection<br/>logged and traceable]
    D --> E[Area-by-area review]
    E --> F{Evidence<br/>sufficient?}
    F -- no --> G[Request more, or record<br/>as insufficient evidence]
    G --> E
    F -- yes --> H[Findings with confidence<br/>and verification steps]
    H --> I[Prioritise:<br/>Now / Next / Later]
    I --> J[Executive summary<br/>plain English]
    I --> K[Technical appendix<br/>evidence and traceability]
    J --> L[Walkthrough<br/>priorities adjust with context]
    K --> L
    L --> M[Access revoked<br/>evidence deleted]
```

## Quick start

No proprietary tools. Node 18 or newer if you want to run the validation checks; everything else is Markdown.

**If you are a founder wanting to understand what a review produces:**

1. Read the [worked example's executive summary](./examples/fictional-saas/executive-summary.md) — that is what you would receive.
2. Then read [`PRR-001` in the technical findings](./examples/fictional-saas/findings.md#prr-001--client-export-endpoint-takes-the-practice-identifier-from-the-request) to see the same issue written for an engineer.
3. Answer the [founder questionnaire](./docs/founder-questionnaire.md) for your own product. The questions you cannot answer are usually the most informative part.

**If you are a reviewer running this:**

From the repository root, run:

```bash
npm run check          # validates the repository; no dependencies to install
```

Then:

1. Send the [founder questionnaire](./docs/founder-questionnaire.md).
2. Fill in [`templates/review-scope.md`](./templates/review-scope.md) and get it confirmed before requesting access.
3. Start [`templates/evidence-log.md`](./templates/evidence-log.md) when access is granted, not later.
4. Work through the relevant [review areas](./docs/review-areas/).
5. Write [`templates/technical-findings.md`](./templates/technical-findings.md) first, then [`templates/executive-summary.md`](./templates/executive-summary.md) from it.
6. Track findings in [`templates/risk-register.csv`](./templates/risk-register.csv) and validate:

   ```bash
   node scripts/validate-risk-register.mjs path/to/your-register.csv
   ```

7. Sequence the work in [`templates/remediation-roadmap.md`](./templates/remediation-roadmap.md).

**If you want an AI coding agent to do a first pass on your own repository:**

1. Clone this toolkit somewhere outside the product you want reviewed.
2. Open your agent in the product repository and ask it to read [`skills/production-readiness-review/SKILL.md`](./skills/production-readiness-review/SKILL.md) from the toolkit and follow it.
3. Answer its five context questions.

The agent reads the repository without changing it, covers three of the ten areas, and writes an evidence log, findings, and a validated risk register. What it can and cannot tell you is set out in [`skills/README.md`](./skills/README.md).

Copy templates to a working location outside this repository. The [`.gitignore`](./.gitignore) is set up to keep client material out, but the right place for it is somewhere else entirely — see [evidence handling](./docs/evidence-handling.md).

## Documentation

| Document | What it is for |
| --- | --- |
| [Methodology](./docs/methodology.md) | How a review is conducted, phase by phase |
| [Scope and limitations](./docs/scope-and-limitations.md) | The boundaries, in detail |
| [Engagement workflow](./docs/engagement-workflow.md) | Intake through closure, with referral criteria |
| [Founder questionnaire](./docs/founder-questionnaire.md) | Sixty-one context questions in plain English |
| [Evidence handling](./docs/evidence-handling.md) | Least-privilege access, redaction, retention, confidentiality |
| [Prioritisation model](./docs/prioritization-model.md) | How findings become an ordered plan |
| [Finding data model](./docs/finding-data-model.md) | Every field, every allowed value, and why |
| [Review areas](./docs/review-areas/) | The ten lenses |
| [Worked example](./examples/fictional-saas/) | A complete synthetic review |
| [Agent skills](./skills/) | Instructions for an AI coding agent to run a read-only first pass |

## Three ideas the toolkit is built on

**Evidence before conclusions.** Every finding separates what was *observed* from what the reviewer *interprets*, cites where the evidence came from, and records confidence. `Insufficient evidence` is a legitimate outcome. Presenting an inference as a fact is not.

**Stage-appropriate judgement.** Early-stage software is supposed to have gaps. Manual deploys, no staging environment, and a monolith are often correct decisions, and a reviewer who flags them as defects is wasting the founder's money. The useful question is when each one stops being fine — and the trigger is almost always a commitment or a person, not a technical threshold.

**No score.** A number like "68/100" implies measurement where there is estimation, invites gaming, and discards the reasoning that produced it. This toolkit sorts findings but never replaces written judgement with a grade. The reasoning is [here](./docs/prioritization-model.md#why-there-is-no-single-score).

## The worked example

[`examples/fictional-saas/`](./examples/fictional-saas/) contains a complete synthetic review of an invented B2B workflow product: a founder who built an MVP with AI assistance, has fourteen paying customers, and is about to hire their first engineer.

> This is a synthetic reference scenario based on common engineering patterns. It does not describe or reproduce a specific client system.

Ten findings, deliberately mixed: one genuine launch blocker, one structural fix behind it, an untested backup, a cost with no ceiling, two things that need writing down, one where the evidence ran out, one that needs a specialist rather than an engineer, and one deliberate tradeoff recorded as acceptable. Four areas are recorded as being in reasonable condition, because a report with no good news is not credible.

## Adapting this as a reviewer

The methodology is opinionated but not fixed. Things people reasonably change:

- **Areas.** Drop what does not apply; a mobile-heavy or data-heavy product needs different emphasis. Deliberately skipping an area beats covering it at `Low` confidence.
- **Depth.** Time-box the review, then decide with the client whether the box buys breadth or depth. Write the choice down so it is not relitigated at delivery.
- **Allowed values.** If your clients think in different terms, change them — but change [the data model](./docs/finding-data-model.md), [the schema](./schemas/risk-register.schema.json), and [the validator](./scripts/validate-risk-register.mjs) together, or the example stops validating.
- **The register format.** The CSV imports into most issue trackers. Some reviewers prefer to work directly in the client's tracker; the field list still applies.
- **Your own house style.** The templates carry guidance comments precisely so they can be edited with the reasoning visible.

What is worth keeping: the observation-versus-interpretation split, explicit confidence, the security boundary statements, and the absence of a score. Those are what make a report defensible six months later.

## Repository contents

```text
docs/            methodology, scope, workflow, data model, and ten review areas
templates/       six deliverable templates with guidance comments
examples/        one complete synthetic review
schemas/         JSON Schema for the risk register
scripts/         four validation scripts, no dependencies
skills/          instructions for an AI coding agent to run a read-only review
```

## Author

Mykhailo Karkachov

- [GitHub](https://github.com/mkarkachov)
- [LinkedIn](https://www.linkedin.com/in/mkarkachov/)

## Contributing

Corrections and practical additions are welcome — particularly from engineers who have run reviews like this and found something here that does not survive contact with reality. See [CONTRIBUTING.md](./CONTRIBUTING.md) and [AGENTS.md](./AGENTS.md).

## Licensing

This repository uses [path-based mixed licensing](./LICENSE):

- `docs/`, `templates/`, `examples/`, and other Markdown files outside the technical paths below are licensed under [CC BY 4.0](./LICENSE-CC-BY-4.0);
- `scripts/`, `schemas/`, `.github/`, `package.json`, `.editorconfig`, and `.gitignore` are licensed under the [MIT License](./LICENSE-MIT).

The listed technical paths take precedence over the general Markdown rule. CC BY 4.0 permits commercial use and adaptation; when licensed material is shared, its attribution and change-notice requirements apply.
