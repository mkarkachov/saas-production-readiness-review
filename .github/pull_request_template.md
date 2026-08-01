# Pull request

## What this changes

<!-- One or two sentences. What is different and why. -->

## Why

<!-- The problem this solves. If it is a correction, what was wrong. -->

## Checks

- [ ] `npm run check` passes
- [ ] Advisory notes from the register validator have been read and are either resolved or explained

## Repository rules

<!-- These map to AGENTS.md. Confirm each one. -->

- [ ] No client material of any kind, however anonymised
- [ ] Nothing implies the worked example is a real engagement
- [ ] No guarantee of security, compliance, scalability, uptime, or absence of data loss
- [ ] Nothing describes the review as a penetration test, audit, certification, or legal opinion
- [ ] No credentials, tokens, personal data, production hostnames, or realistic secrets
- [ ] No invented metrics, testimonials, or adoption claims
- [ ] No email addresses, badges, marketing language, or emoji
- [ ] No new dependency, framework, or build step
- [ ] No change to the licensing map or licence texts without explicit owner approval

## If this touches the worked example

- [ ] `findings.md`, `risk-register.csv`, `executive-summary.md`, and `remediation-roadmap.md` all agree
- [ ] The distribution table in `examples/fictional-saas/README.md` is updated
- [ ] Cross-references between findings are still valid
- [ ] Every Markdown file still carries the synthetic-data notice
- [ ] The executive summary does not overstate confidence relative to the findings

## If this touches the data model

- [ ] `docs/finding-data-model.md`, `schemas/risk-register.schema.json`, and `scripts/validate-risk-register.mjs` are all updated together
- [ ] The worked example still validates

## Notes for the reviewer

<!-- Anything you are unsure about, or a decision you would like a second opinion on.
Saying "I was not sure about X" is welcome — it is the same standard the methodology
asks of reviewers. -->
