# Contributing

Contributions are welcome, particularly from engineers who have run reviews of this kind and found something here that does not survive contact with reality.

Before opening a pull request, please read [`AGENTS.md`](./AGENTS.md). It applies to human contributors as much as to coding agents, and it explains the constraints that keep this repository useful.

## Most useful contributions

- **A check that catches something real.** A practical check in a review area, with the failure mode it catches and why it matters at early stage.
- **A correction.** Something stated here that is wrong, out of date, or does not hold in practice.
- **A better worked example of wording.** Finding text that is accurate and specific without being alarmist is genuinely difficult, and good examples are more valuable than more checklist items.
- **A stage-appropriate tradeoff.** Something the toolkit treats as a problem that is actually a reasonable early-stage decision, or the reverse.
- **A clarity fix in the templates.** If a template field is ambiguous when you try to fill it in, that is a defect.

## Less useful contributions

- More checklist items without the reasoning behind them. Length is not the goal.
- A numeric scoring system. See [why there is no single score](./docs/prioritization-model.md#why-there-is-no-single-score).
- A new review area. Ten is already at the edge of what one reviewer can cover; new areas need owner approval.
- Anything that adds a dependency, a framework, or a build step.
- Badges, marketing language, or emoji.

## Hard boundaries

Pull requests containing any of the following will be closed:

- real client material of any kind, however anonymised;
- anything implying the example is a real engagement;
- guarantees about security, compliance, scalability, uptime, or data loss;
- language describing the review as a penetration test, audit, certification, or legal opinion;
- credentials, tokens, personal data, or realistic secrets, including in examples;
- invented metrics, testimonials, or adoption claims;
- email addresses;
- changes to the licensing map or licence texts without explicit owner approval.

## Licensing contributions

This repository uses [path-based mixed licensing](./LICENSE). By submitting a contribution, you agree that it may be distributed under the licence assigned to its destination path: CC BY 4.0 for the content paths and MIT for the technical paths. The path map in `LICENSE` is authoritative.

## Tone

The audience includes founders who built their product with AI assistance and are doing a reasonable job under real constraints. Write for them:

- describe patterns and their costs, not the people who produced them;
- no fear, ridicule, or superiority about AI-assisted development or contractor-built systems;
- prefer a concrete example to an abstract principle;
- British English.

## Before you open a pull request

```bash
npm run check
```

That runs four checks, all of which must pass:

| Check | What it does |
| --- | --- |
| `check:markdown` | Heading structure, table column consistency, closed code fences |
| `check:links` | Internal links and anchors resolve. External links are listed, never fetched |
| `check:content` | Line endings, whitespace, unresolved placeholder markers, credential patterns, no emoji, no email addresses, synthetic-data notice on every example document |
| `check:register` | The register CSVs against `schemas/risk-register.schema.json`, plus consistency rules a schema cannot express |

No dependencies to install. Node 18 or newer.

The register validator also emits advisory notes. They do not fail the build, but they usually mean a priority was adjusted without the finding explaining why — which is worth fixing.

## Editing the finding data model

Allowed values live in three places, and all three must move together:

1. [`docs/finding-data-model.md`](./docs/finding-data-model.md) — the human definitions.
2. [`schemas/risk-register.schema.json`](./schemas/risk-register.schema.json) — the machine-readable enums.
3. [`scripts/validate-risk-register.mjs`](./scripts/validate-risk-register.mjs) — the priority grid and consistency rules.

Then update the worked example, which will otherwise fail validation. The validator deliberately refuses to run if the schema uses a keyword it does not implement, rather than silently skipping a constraint.

## Editing the worked example

The example is internally consistent by design. A change to one finding usually requires changes to five files:

- `examples/fictional-saas/findings.md`
- `examples/fictional-saas/risk-register.csv`
- `examples/fictional-saas/executive-summary.md`
- `examples/fictional-saas/remediation-roadmap.md`
- the distribution table in `examples/fictional-saas/README.md`

Cross-references between findings must stay valid, and the executive summary must not contradict the technical findings — including on confidence.

## On secret scanning

CI runs Gitleaks against the fetched Git history. The action is pinned to a verified commit SHA, receives a read-only `GITHUB_TOKEN`, and does not upload reports or post pull-request comments. A licence key is not required while the repository belongs to a personal GitHub account; moving it to an organisation account requires revisiting that configuration.

`check:content` remains as a fast local gate for a narrow set of common credential patterns. It is supplementary: it scans selected text files in the working tree and does not inspect Git history. Repository secret scanning and push protection should also be enabled in GitHub settings when the repository is public.

## Reporting a problem

Open an issue. If it concerns something potentially sensitive — a real credential pattern, or material that looks like it came from a real system — say so in the issue title without including the content itself.
