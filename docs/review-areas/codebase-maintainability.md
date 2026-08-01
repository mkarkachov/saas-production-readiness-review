# Codebase maintainability

## Why this matters at early stage

Maintainability is a cost, not a virtue. The question is never "is this clean code?" — it is "what will the next change cost, and is that cost about to be paid by more people?"

For a solo founder-developer, an untidy codebase they wrote and remember is cheap to work in. The moment a second person joins, or the original author leaves, the same codebase becomes expensive. This is why maintainability findings are usually `Next` rather than `Now`, and why they become urgent precisely when the founder is about to hire.

The measurable symptom to look for is **fear**: which parts of the code does the current developer avoid touching? That answer locates the real problem faster than any static analysis.

## Context questions

- Who works in this codebase today? Who will in three months?
- Which parts do you avoid changing, and why?
- When did something last take much longer than expected? What was it?
- Are there areas nobody currently understands?
- Which parts were generated with AI assistance, and were they reviewed line by line?
- Is there a known "temporary" solution still in place?
- How long does a new developer take to make their first useful change?

## Evidence to request

- Read-only repository access, including full commit history.
- Linter, formatter, and type-checker configuration.
- `package.json` scripts or equivalent task definitions.
- CI configuration.
- Dependency manifests and lockfiles.
- Any code review conventions, contribution guide, or `AGENTS.md` / `CLAUDE.md` / `.cursorrules` style instruction files.

## Practical checks

**Run the project's own tooling.** If a linter, formatter, and type checker are configured, run them and count the output. A repository with 400 lint errors has tooling that is configured but not enforced — which is a different finding from having no tooling.

**Check type safety honestly.** In TypeScript projects, look for `strict` mode, and then for the escape hatches: `any`, `as unknown as`, `@ts-ignore`, `// @ts-expect-error` without an explanation. Counting them is more informative than the compiler's exit code, because a project can pass type checking while asserting its way around every interesting boundary.

**Look for duplication that has diverged.** Copy-paste is cheap and often fine. Copy-paste where the copies now behave differently is a live bug waiting for someone to fix only one of them. This is a very common pattern in AI-assisted code, where similar blocks are generated repeatedly rather than extracted.

**Find the largest files and the deepest functions.** Not because size is inherently bad, but because the largest file in a fast-built codebase is usually where the unclear logic collected. Read it.

**Read error handling.** Specifically: how many `catch` blocks swallow the error or log and continue? Silent failure is the most expensive maintainability defect at early stage, because it converts bugs into mysteries.

**Check dependencies for judgement, not just for vulnerabilities.** Look for: multiple libraries doing the same job, packages with a single maintainer and no recent releases doing something critical, and dependencies that appear in the manifest but nowhere in the code. Run the ecosystem's audit command, but treat the results as a starting point — a high-severity advisory in a dev-only dependency is not a launch blocker.

**Read the commit history for the shape of the work.** Not to judge anyone: to understand whether changes arrive in reviewable pieces, whether there is any review at all, and whether there are large unexplained bulk commits (a common signature of generated code that was committed without close reading).

**Check consistency of conventions.** Multiple ways of doing the same thing — three HTTP client patterns, two date libraries, both callbacks and promises — mean a new developer must learn all of them. Inconsistency costs more than any individual choice.

## Common warning signals

- Type-checking or linting configured but failing, with CI not running it.
- Widespread `any` or type assertions at data boundaries (API responses, database results, form input).
- Empty `catch` blocks, or `catch` blocks that only `console.log`.
- Commented-out code blocks retained "just in case".
- `TODO` or `FIXME` comments referencing behaviour the product currently depends on.
- Files over ~1000 lines containing unrelated responsibilities.
- Two implementations of the same business rule with different outcomes.
- Dependencies in the manifest not used anywhere.
- Secrets or configuration values committed in earlier history (check history, not just `HEAD`).
- No consistent formatting, suggesting no pre-commit or CI enforcement.
- Generated code retained with placeholder names or template comments still in it.

## Stage-appropriate tradeoffs

| Choice | Reasonable early | Becomes a problem when |
| --- | --- | --- |
| No abstraction layer over the database | Yes | Query logic is duplicated across many call sites, or tenancy needs central enforcement |
| Some duplicated logic | Yes | The copies diverge, or a rule change needs finding all of them |
| Loose types at the edges | Tolerable | Runtime errors reach users, or refactoring becomes guesswork |
| Long files | Yes | More than one person edits them concurrently |
| No formal code review | Yes, for a solo developer | A second developer joins, or generated code is being merged unread |
| `TODO` comments | Yes, if they are not load-bearing | The `TODO` describes a known correctness gap in a live path |
| Mixed conventions | Tolerable | Onboarding time is visibly affected |

## Example findings

> **Type assertions at the API boundary hide a class of runtime failures.** `src/api/client.ts` casts all responses with `as ApiResponse` without validation, in 14 call sites. When an upstream response shape changes, the failure surfaces later and in an unrelated place, making it harder to diagnose. Runtime validation at this single boundary would be a contained change (`S`). Not urgent while the API is stable, but worth doing before a second developer starts relying on the types. Confidence: `High`.

> **Two implementations of the billing period calculation produce different results at month boundaries.** `src/billing/period.ts` and `src/reports/period.ts` both compute a billing period; the first treats the period as inclusive of the end date, the second as exclusive. Whether this affects customer-visible figures depends on which one feeds invoicing, which I could not determine from the code alone. Recommend confirming and consolidating. Confidence: `Medium` — divergence observed, customer impact not verified.

> **Formatting and linting are consistently applied and enforced in CI.** ESLint and Prettier are configured, pass cleanly, and run on every pull request. This is a meaningful contributor to onboarding speed and is worth preserving as the team grows. `Informational`; no action needed. Confidence: `High`.

> **Roughly 15% of the codebase is not currently understood by anyone available.** The founder identified `src/integrations/` as written by a contractor who is no longer contactable, and reported avoiding changes to it. It handles two customer-facing integrations. This is not currently causing failures, but it means an integration bug would have no owner. Recommend a documented walkthrough by the next engineering hire in their first month, before it is needed under pressure. Confidence: `Medium` — based on interview plus the absence of comments and tests in that directory.

## When to involve a specialist

- A rewrite or major migration is being considered — get a second independent opinion, since the incentive to recommend one is obvious and the founder should hear from someone with nothing to gain.
- The codebase uses a language or framework outside the reviewer's competence deeply enough that judgement would be guesswork.
- Suspected licence incompatibility in dependencies — this is a legal question, not an engineering one.
- Performance problems requiring profiling infrastructure the review cannot access.

## References

- [OWASP Dependency-Check](https://owasp.org/www-project-dependency-check/) — dependency vulnerability scanning.
- [Semantic Versioning](https://semver.org/) — for reasoning about upgrade risk.
- [TypeScript strictness reference](https://www.typescriptlang.org/tsconfig/strict) — what `strict` actually turns on.
- [Working Effectively with Legacy Code, Michael Feathers](https://www.oreilly.com/library/view/working-effectively-with/0131177052/) — still the best framing for changing code you do not fully understand.
