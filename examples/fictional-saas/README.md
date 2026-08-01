# Worked example — a synthetic review

> This is a synthetic reference scenario based on common engineering patterns. It does not describe or reproduce a specific client system.

Everything in this directory is invented. The product, the founder, the code paths, the file names, the costs, and the findings were all written to illustrate the method. No client work, report, artefact, or engagement is reproduced or paraphrased here. Nothing was copied from a real system.

The product name "Onboardly" is a placeholder chosen for readability. Any resemblance to a real product, company, or person is coincidental and unintended.

## Why the example exists

A methodology document tells you what a review should contain. It does not show you what a *good* finding looks like, or how the same issue is worded differently for a founder and for an engineer. This example exists to show both, including the parts that are usually left out of published examples:

- a finding where the evidence was insufficient and the honest answer was "I don't know yet";
- a finding where the correct recommendation was "this needs a specialist, not me";
- a deliberate tradeoff recorded as acceptable rather than as a problem;
- areas found to be in reasonable condition;
- priorities that were adjusted against the grid, with the reasoning written down.

Not every finding is critical. That is the point. A report where everything is urgent has not done the work of prioritising.

## Read in this order

| Document | Audience | What it shows |
| --- | --- | --- |
| [`product-context.md`](./product-context.md) | Reviewer | The context and scope established before any technology was examined |
| [`executive-summary.md`](./executive-summary.md) | Founder | Plain English, decision-first, no jargon |
| [`findings.md`](./findings.md) | Engineer | Ten findings with evidence, interpretation, and verification |
| [`risk-register.csv`](./risk-register.csv) | Tracking | The same ten findings as structured data |
| [`remediation-roadmap.md`](./remediation-roadmap.md) | Both | Sequenced into `Now`, `Next`, `Later`, with what not to do |

Reading the executive summary and then the findings for `PRR-001` is the quickest way to see how one issue is expressed for two audiences.

## Finding distribution

| ID | Area | Priority | Confidence | Timing | Illustrates |
| --- | --- | --- | --- | --- | --- |
| `PRR-001` | Authentication and authorization | Critical | High | Now | A genuine launch blocker |
| `PRR-002` | Authentication and authorization | High | High | Next | A structural fix behind a tactical one |
| `PRR-003` | Observability and operations | High | High | Now | A cheap enabler that sequences early |
| `PRR-004` | Reliability and recovery | High | High | Now | An untested assumption, not a broken system |
| `PRR-005` | Cloud and third-party costs | Medium | High | Now | Bounded downside on a metered dependency |
| `PRR-006` | Documentation and handover | Medium | High | Next | Important but not urgent, tied to hiring |
| `PRR-007` | AI-assisted development | Medium | High | Next | A guardrail, not a criticism |
| `PRR-008` | Data and privacy baseline | Medium | Medium | Next | Partial evidence, stated as such |
| `PRR-009` | Data and privacy baseline | High | Low | Next | Insufficient evidence plus a specialist referral |
| `PRR-010` | Testing and release confidence | Informational | High | Later | An accepted early-stage tradeoff |

Four `Now` items, five `Next`, one `Later`. Total remediation effort in the `Now` horizon is roughly three days — deliberately, because the fictional team has one part-time developer.

## Validating the register

```bash
node scripts/validate-risk-register.mjs examples/fictional-saas/risk-register.csv
```

This checks structure, required fields, and allowed values against [`schemas/risk-register.schema.json`](../../schemas/risk-register.schema.json). It also checks internal consistency — for example, that a finding with `Insufficient evidence` status does not claim `High` confidence.

## Using it as a starting point

Copy the [templates](../../templates/) rather than this directory. The templates carry guidance comments; these files have had them removed, as a real deliverable would.

## Scope reminder

This example is illustrative. It is not a penetration test, a security audit, a compliance assessment, or legal advice, and it does not demonstrate that any product is secure, compliant, or scalable. See [scope and limitations](../../docs/scope-and-limitations.md).
