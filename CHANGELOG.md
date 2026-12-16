# Changelog

Notable changes to this toolkit. Format loosely follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

Version numbers describe the maturity of the methodology, not a released software product.

## [Unreleased]

### Added

- **Agent skill.** Instructions for an AI coding agent to run a read-only first pass over a repository in three review areas and write an evidence log, findings, and a validated risk register ([`skills/`](./skills/)).

### Changed

- **Register validator.** A file argument is now resolved against the current working directory, so a register outside this repository can be validated by its own path.
- **Markdown check.** A YAML front matter block at the top of a file is skipped.

## [0.1.0] - 2026-12-17

First tagged version. The repository has been public since 2026-08-01.

### Added

- **Methodology.** Six-phase review process, five-layer separation of observation, evidence, interpretation, risk, and recommendation, and an evidence-depth rule ([`docs/methodology.md`](./docs/methodology.md)).
- **Scope and limitations.** Explicit boundaries against penetration testing, security audit, compliance assessment, legal advice, and formal due diligence ([`docs/scope-and-limitations.md`](./docs/scope-and-limitations.md)).
- **Engagement workflow.** Intake through closure, with a Mermaid flow diagram and referral criteria ([`docs/engagement-workflow.md`](./docs/engagement-workflow.md)).
- **Founder questionnaire.** Sixty-one context questions in plain English ([`docs/founder-questionnaire.md`](./docs/founder-questionnaire.md)).
- **Evidence handling.** Least-privilege access ladder, redaction expectations, storage and retention, and confidentiality rules including AI tool use ([`docs/evidence-handling.md`](./docs/evidence-handling.md)).
- **Prioritisation model.** Likelihood and impact grid, documented judgement adjustments, `Now` / `Next` / `Later` horizons, and the reasoning for having no single score ([`docs/prioritization-model.md`](./docs/prioritization-model.md)).
- **Finding data model.** Eighteen fields with defined allowed values, CSV conventions, and a worked example ([`docs/finding-data-model.md`](./docs/finding-data-model.md)).
- **Ten review areas.** Architecture, codebase maintainability, authentication and authorization, data and privacy baseline, reliability and recovery, observability and operations, testing and release confidence, cloud and third-party costs, documentation and handover, and AI-assisted development ([`docs/review-areas/`](./docs/review-areas/)).
- **Six templates.** Review scope, evidence log, technical findings, executive summary, remediation roadmap, and risk register, each with guidance comments ([`templates/`](./templates/)).
- **Synthetic worked example.** A fictional B2B workflow SaaS with product context, ten findings, an executive summary, a risk register, and a remediation roadmap ([`examples/fictional-saas/`](./examples/fictional-saas/)).
- **JSON Schema for the risk register** ([`schemas/risk-register.schema.json`](./schemas/risk-register.schema.json)).
- **Four validation scripts**, zero runtime dependencies: Markdown structure, internal links, content policy and credential patterns, and register schema plus consistency rules ([`scripts/`](./scripts/)).
- **CI workflow** with `contents: read` permissions and third-party actions pinned to verified commit SHAs ([`.github/workflows/quality.yml`](./.github/workflows/quality.yml)).
- **Repository rules for coding agents** ([`AGENTS.md`](./AGENTS.md)) and a disclaimer ([`DISCLAIMER.md`](./DISCLAIMER.md)).
- **Path-based mixed licensing:** CC BY 4.0 for content and MIT for the technical paths defined in [`LICENSE`](./LICENSE).

### Changed

- **README.** Removed the opening sentence that read as a service offer. The toolkit is a public methodology, not an engagement on sale.

### Deliberately not included

- Any numeric readiness score.
- Runtime dependencies, a build step, or a framework.
- A contact email address.
