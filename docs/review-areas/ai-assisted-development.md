# AI-assisted development

## Starting position

AI-assisted development is a legitimate and effective way to build software. Products that would not have existed five years ago now reach paying customers because a founder could build the first version themselves. That is a genuinely good thing, and a reviewer who treats it as a defect is both wrong and useless to the person paying them.

The honest observation is narrower and more useful: **AI assistance changes where the risk sits.** It removes the constraint that used to force review — you no longer have to understand every line to produce a working system. That constraint was accidental, but it did useful work. When it disappears, the guardrails have to be deliberate instead.

So this area is not about whether AI was used. It is about whether the guardrails around fast generation are proportionate to what the product now carries. A reviewer looks for missing gates, not for generated code.

Two framings to avoid, both unhelpful:

- *"This is AI slop."* Dismissive, unspecific, and not a finding. Describe the actual pattern and its actual cost.
- *"AI wrote it, so it's fine."* Generation quality varies with the quality of the prompt, the context, and the review — none of which is visible in the output.

Findings in this area name patterns, not people. "The export handler does not check organisation" is a finding. "The AI got this wrong" is editorialising, and it is also probably inaccurate — the more common cause is that nobody specified the requirement.

## Why this matters at early stage

Specific, observable consequences worth checking for:

- **Volume outpaces review.** More code is produced than anyone has read closely. The unread portion is where the surprises live.
- **Local correctness, global inconsistency.** Each generated piece works; together they use three different patterns for the same job, because each was produced without knowledge of the others.
- **Plausible-looking gaps.** Generated code often has the shape of correct code — a `try/catch`, a validation call, a permission check — without the substance. This is harder to spot than obviously missing code, because it does not look missing.
- **Requirements that were never stated.** Multi-tenancy, rate limiting, idempotency, and audit trails do not appear unless asked for. A model produces what was described, and nobody describes what they do not know to ask about.
- **Confident tests.** Generated tests tend to assert current behaviour. If the behaviour is wrong, the test locks in the bug and reports success.
- **Dependency drift.** Packages chosen for plausibility rather than for maintenance status.

None of these is unique to AI assistance. All of them appear faster and at greater volume with it.

## Context questions

- Which parts were built with heavy AI assistance? Which were written by hand?
- What tools do you use, and how do you work with them — small changes, or large generated features?
- Do you have repository instructions (`AGENTS.md`, `CLAUDE.md`, `.cursorrules`, `.github/copilot-instructions.md`)? What do they say?
- Is generated code read line by line before merging, skimmed, or accepted when it works?
- Has an AI tool ever had write access to production, a production database, or deploy permissions?
- Has a generated change ever caused a production problem? What happened?
- Do you paste code, configuration, logs, or customer data into AI tools? Which ones?
- How are dependencies chosen — by name suggestion, or by checking them?
- Are there parts you cannot fully explain?

## Evidence to request

- Read-only repository access, including full commit history.
- Any repository instruction files for AI tools.
- CI configuration and branch protection settings.
- Pull request history, to see what review actually looked like.
- Dependency manifests and lockfiles.
- A description of which tools have or had access to which systems.

## Practical checks

### Repository instructions and context quality

Look for instruction files. Their presence indicates deliberate practice; their *content* tells you what the model was told to care about. Useful instructions state: the tenancy model, how authorization must be applied, which patterns to follow, what must never be done (no new dependencies without approval, no direct database access outside the data layer), and how to run tests.

An absent or generic instruction file is not a defect on its own — but for a founder who intends to keep building this way, adding a good one is one of the highest-leverage recommendations available. It makes the guardrail structural rather than a matter of remembering.

Also check whether the instructions match reality. Instructions describing a pattern the codebase does not follow will actively make future generation worse.

### Review gates

The question is not whether generated code was reviewed, but whether anything *would have caught* a problem:

- Does CI run on every change, and is it required to pass before merge?
- Are lint, type check, and tests all in that gate?
- Is there branch protection, or can anything be pushed to the main branch?
- For a solo developer, is there any self-review step — a diff read before merge, at minimum?

Look at commit sizes in history. Large single commits touching many files with a generic message are a signature of code committed without close reading. That is worth noting neutrally as a signal about where to look, not as an accusation.

### Correctness gaps that generation does not fill

Check these specifically, because they are systematically absent unless requested:

- **Tenancy and authorization on every path** — cross-reference [authentication and authorization](./authentication-and-authorization.md). This is by far the most common serious gap.
- **Idempotency** on webhook handlers, payment operations, and retried jobs.
- **Rate limiting** on public and authentication endpoints.
- **Transaction boundaries** — multi-step writes without a transaction, leaving partial state on failure.
- **Input validation at trust boundaries**, as opposed to type annotations that vanish at runtime.
- **Error propagation** — swallowed errors, and `catch` blocks that log and continue as though nothing happened.
- **Pagination** on list endpoints over tables that grow.
- **Timezone and locale handling** in date logic, which is a persistent generated-code weak spot.

### Hallucinated and misused APIs

- Calls to library functions that do not exist in the installed version, or that exist with different signatures. These surface at runtime, on paths that were never exercised.
- Configuration options that look plausible but are silently ignored — the dangerous case, because a security setting that does nothing looks exactly like one that works. Verify security-relevant options against the library's actual documentation.
- Dependencies present in the manifest but never imported.
- Packages whose name is close to a well-known one. Verify unfamiliar packages against their registry page and repository — check downloads, last publish, and whether the repository exists. This also covers the slopsquatting risk, where an attacker registers a package name that models are known to hallucinate.

### Tests

- Do tests assert business rules, or that a mock was called?
- Do they cover the tenancy boundary and the critical paths, or the easy pure functions?
- Were any tests written to match observed behaviour rather than intended behaviour? A test that documents a bug is worse than no test.
- Are there large snapshot tests that get regenerated whenever they fail?

### Secret handling

- Secrets committed in history — check history, not just `HEAD`. Generated example configuration sometimes gets filled in with real values.
- `.env` files not in `.gitignore`.
- Credentials in code comments, in a README, or in a file created "temporarily".
- Any secret that has ever been pasted into an AI tool should be treated as disclosed and rotated.

### Production permissions for AI tools

Ask directly and without judgement, because the answer is often yes and the founder may not have thought about it:

- Has an assistant or agent had credentials that could write to production?
- Has an agent been able to run migrations, deploy, or modify infrastructure?
- Have production database credentials been in any tool's environment?
- Has an agent been given a cloud key with broad permissions for convenience?

The recommendation is consistent: agents get read-only access to non-production environments, and human approval sits before anything that touches production or data. Where broad credentials have been exposed, recommend rotation.

### Confidentiality

- Has client or customer data been pasted into a tool whose data handling nobody has checked?
- If the product has confidentiality obligations to its own customers, do the tools in use conflict with them?
- Are enterprise or zero-retention settings enabled where available?

This is a real exposure and it is routinely overlooked. It also applies to the reviewer — see [evidence handling](../evidence-handling.md).

### Ownership and attribution

Note the current state plainly and refer onward rather than opining:

- Copyright status of AI-generated code is unsettled and jurisdiction-dependent.
- Some tools' terms affect how output may be used; these change over time.
- Generated code closely reproducing a licensed source is a licence question, not an engineering one.

If IP ownership matters commercially — an acquisition, an investment, a customer requirement — the founder needs a lawyer, not a reviewer. Say so and move on.

### Human approval points

Reviewers should look for, and recommend where absent, explicit human approval before:

- schema migrations, especially destructive ones;
- any change to authentication or authorization code;
- adding a new dependency;
- changes to infrastructure, IAM, or network configuration;
- anything touching payments or billing;
- bulk data operations;
- deploying to production.

These are the points where an autonomous mistake is expensive or irreversible. Everything else can be fast.

## Common warning signals

- No repository instruction file, and an intention to keep building with AI assistance.
- Instructions that contradict the actual codebase patterns.
- Large bulk commits with generic messages touching unrelated areas.
- Three different patterns for the same operation across the codebase.
- Error handling that is present in form but swallows everything.
- Validation code that is never called on the request path.
- Unused dependencies, or dependencies with names close to popular packages.
- Configuration keys that do not exist in the library's API.
- Tests asserting mock invocations rather than outcomes.
- Secrets anywhere in git history.
- An agent or assistant with production credentials.
- The founder unable to explain what a load-bearing module does.
- `TODO` comments describing a security control that was never implemented.

## Stage-appropriate tradeoffs

| Choice | Reasonable early | Becomes a problem when |
| --- | --- | --- |
| Heavy AI assistance for feature work | Yes | Security-relevant code is merged unread |
| Generated code merged after a functional check | Tolerable for UI and presentation | It touches auth, payments, migrations, or tenancy |
| No repository instruction file | Tolerable at prototype stage | Generation volume is high, or a second contributor joins |
| Solo developer with no second reviewer | Yes | The change touches something irreversible — get a second opinion on those specifically |
| Some code the founder cannot fully explain | Tolerable | It is in a critical path, or the founder is the only maintainer |
| Agent with write access to a local or scratch environment | Yes | Any path exists from that environment to production data |
| Accepting generated dependency choices | Tolerable | The dependency is unfamiliar, unmaintained, or handles security-relevant work |

## Example findings

> **No repository instructions exist for AI coding tools, and development is expected to continue this way.** The codebase shows no `AGENTS.md`, `CLAUDE.md`, or equivalent. The founder plans to keep using an AI assistant alongside the incoming engineer. An instruction file stating the tenancy rule, the required use of the scoped query helper, the "no new dependencies without approval" rule, and the test command would make several of this report's other recommendations self-reinforcing rather than reliant on memory. Half a day of work with compounding benefit. `Now`, effort `XS`. Confidence: `High`.

> **A configuration option in the rate limiting setup does not exist in the installed library version.** `src/middleware/rate-limit.ts` passes `maxRequestsPerWindow`, which is not a recognised option in the installed version — the correct key is `max`. The option is silently ignored, so the middleware runs with its default limit rather than the intended one. This is the failure mode worth watching for: the code reads as though a control is configured, while the control is not doing what was intended. Recommend correcting the key and adding a test that asserts a request is actually rejected after the limit. `Next`, effort `XS`. Confidence: `High` — verified against the installed version's type definitions.

> **Three different HTTP client patterns are used across the integrations.** `fetch` with manual JSON handling, `axios` with an interceptor, and a hand-written wrapper appear in different modules, with different timeout and error-handling behaviour — one has no timeout at all. Each works. Together they mean a new contributor must learn all three, and reliability behaviour is inconsistent. Not urgent; worth consolidating when the integration code is next touched. `Later`, effort `M`. Confidence: `High`.

> **Production database credentials were present in an AI coding tool's environment.** The founder confirmed that a terminal session with production environment variables loaded was used with an agentic coding tool for debugging. No incident is known and no unexpected changes were identified. Recommend rotating the credential, and keeping production credentials out of any agent-accessible environment going forward. The recommendation is about removing a class of risk, not about a mistake — this is an easy thing to do without noticing. `Now`, effort `XS`. Confidence: `High` on the exposure; no evidence of misuse, and I did not review database audit logs.

> **AI-assisted development in this codebase shows evidence of deliberate practice in the frontend.** Component code is consistent, uses a single state management approach, and includes meaningful tests on the two most complex forms. Whatever process produced it worked; it is worth applying the same approach to the API layer, where consistency is weaker. `Informational`. Confidence: `Medium`.

## When to involve a specialist

- IP ownership or licensing of generated code matters commercially — legal counsel.
- Generated code may reproduce licensed source in a way that creates obligations — legal counsel.
- Confidentiality obligations may have been breached by data sent to a third-party tool — legal and possibly incident response.
- An agent had broad production permissions and unauthorised activity cannot be ruled out — incident response, before continuing the review.
- Regulated environments where automated code generation touches change-control requirements.

## References

- [OWASP Top 10 for LLM Applications](https://owasp.org/www-project-top-10-for-large-language-model-applications/) — for products that *use* models, complementary to this area which is about products *built with* AI assistance.
- [NIST AI Risk Management Framework](https://www.nist.gov/itl/ai-risk-management-framework)
- [GitHub: about repository custom instructions](https://docs.github.com/en/copilot/customizing-copilot/adding-repository-custom-instructions-for-github-copilot) — one concrete format; the principle applies to any tool.
- [OpenSSF Concise Guide for Evaluating Open Source Software](https://best.openssf.org/Concise-Guide-for-Evaluating-Open-Source-Software) — practical criteria for judging a suggested dependency.
