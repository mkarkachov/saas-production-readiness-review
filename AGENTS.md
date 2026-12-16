# Instructions for coding agents

Rules for AI coding agents and human contributors working in this repository. They exist because the repository's value depends on being truthful and narrowly scoped, and both are easy to erode with well-intentioned additions.

Read this before changing anything. If a request conflicts with these rules, say so rather than complying.

## What this repository is

A methodology, a set of templates, and a synthetic worked example for conducting stage-appropriate technical reviews of early-stage SaaS products. It is documentation with a small amount of validation code. It is not an application, and it is not a marketing site.

## Hard rules

Do not, under any circumstances:

1. **Add real client material.** No client code, reports, templates, diagrams, tickets, logs, screenshots, configurations, incident details, or internal documentation. Everything here is written from scratch.
2. **Imply the example is real.** The fictional scenario must never be presented as a real client or engagement, and no wording may hint that it is anonymised real work.
3. **Claim guarantees.** Nothing may state or imply that the toolkit guarantees security, compliance, scalability, uptime, absence of data loss, or investment readiness.
4. **Blur the security boundary.** The review is never described as a penetration test, security audit, certification, compliance assessment, or legal opinion. Security-related documents must keep their explicit scope note.
5. **Add credentials or personal data.** No real or realistic secrets, tokens, keys, connection strings, personal data, production hostnames, customer names, or private repository names — including in examples.
6. **Invent evidence.** No testimonials, usage numbers, client results, certifications, benchmarks, adoption figures, or business outcomes. If a number cannot be sourced, it does not go in.
7. **Publish contact details.** No email addresses. The author section links to GitHub and LinkedIn only.
8. **Remote publication is owner-controlled.** Do not create a remote, push,
   create a release or tag, or change repository visibility unless the owner
   explicitly requests the exact action and target. Before the first public push,
   run all checks and inspect the repository for secrets, personal data, client
   material, private names, and unintended files. Changing an existing repository
   from private to public requires separate explicit confirmation. Do not change
   the path-based licensing map or licence texts without explicit owner approval.

## Tone rules

- **Respect AI-assisted founders.** AI-assisted development is legitimate and effective. Never use fear, ridicule, condescension, or superiority when discussing it, "vibe coding", contractor-built systems, or non-technical founders. Describe patterns and their costs; do not editorialise about the person who built it.
- **Describe patterns, not people.** "The export handler does not check organisation" — not "the developer forgot" or "the AI got it wrong".
- **No marketing register.** No superlatives, no vanity badges, no hype, no aggressive calls to action, no emoji. Value must be evident before any mention of the author.
- **Calm and specific.** Prefer a concrete example to an abstract claim. Prefer "this costs X when Y happens" to "this is a best practice".
- **No filler.** No repetitive introductions, no restating the section title as its first sentence, no walls of checkboxes without context.

## Content rules

### Evidence and confidence

Every material claim in a finding separates observation from interpretation and records confidence. This is the core discipline of the whole repository. When editing findings or examples:

- observations contain no adjectives and no conclusions;
- interpretations state what was *not* verified;
- confidence describes the evidence, not the writer's feelings;
- `Insufficient evidence` is a legitimate outcome and must not be quietly replaced with a guess.

### Synthetic-data notice

Every Markdown file under `examples/` must contain this sentence verbatim:

> This is a synthetic reference scenario based on common engineering patterns. It does not describe or reproduce a specific client system.

`scripts/check-content.mjs` enforces this. `examples/fictional-saas/risk-register.csv` cannot carry a prose notice without corrupting the data, so the directory README states it on the register's behalf.

### No scores

Do not introduce a headline numeric readiness score, maturity level, or percentage grade. A derived sort order is acceptable; a single number that replaces written judgement is not. The reasoning is in [`docs/prioritization-model.md`](./docs/prioritization-model.md#why-there-is-no-single-score).

### Internal consistency

The example is a system, not a set of documents. If you change a finding, update all of: `findings.md`, `risk-register.csv`, `executive-summary.md`, `remediation-roadmap.md`, and the distribution table in `examples/fictional-saas/README.md`. Cross-references between findings (`PRR-001` referring to `PRR-002`) must stay valid.

The register must also stay consistent with [`docs/finding-data-model.md`](./docs/finding-data-model.md) and the grid in [`docs/prioritization-model.md`](./docs/prioritization-model.md). If you change allowed values in one place, change the schema, the docs, and the validator together.

The agent skill under `skills/` refers to the methodology, the data model, the templates, and the three review areas by path and by section name. If you rename or move any of them, update the skill in the same change.

## Technical rules

- **No runtime dependencies.** The validation scripts use the Node standard library only. Do not add a package, a linter, a test framework, or a build step. If a check needs a dependency, argue for it first — the answer is usually to write twenty lines instead.
- **No frameworks.** Nothing here needs one. Adding one to look technical is the exact failure this repository warns about.
- **Scripts must be deterministic.** No network calls in CI. External links are listed, never fetched.
- **CI stays least-privilege.** `permissions: contents: read`. Third-party actions are pinned to verified commit SHAs with the version in a trailing comment.
- **British English**, LF line endings, no tabs, no trailing whitespace, one final newline. Enforced by `scripts/check-content.mjs`.
- **Templates keep their guidance.** HTML comments in `templates/` are instructions for the person filling them in. Do not remove them. Example files under `examples/` have them removed on purpose, as a real deliverable would.

## Before proposing a change

Run all checks:

```bash
npm run check
```

Or individually:

```bash
node scripts/check-markdown.mjs
node scripts/check-links.mjs
node scripts/check-content.mjs
node scripts/validate-risk-register.mjs
```

All four must pass. Advisory notes from the register validator do not fail the build but should be read — they usually mean a priority was adjusted without explanation.

## Changes that need explicit owner approval

Do not make these without being asked directly:

- changing the path-based licensing map, licence texts, copyright notice, or attribution wording;
- adding a dependency, package manifest field, or build step;
- adding a new review area, or renaming an existing one;
- changing allowed values in the finding data model or the schema;
- anything touching positioning, pricing, availability, or claims about the author;
- creating a remote, pushing, releasing, or changing visibility.

## When unsure

Say so. An honest "this needs a decision from the owner" is worth more than a plausible guess — which is, not coincidentally, the same standard the methodology asks of reviewers.
