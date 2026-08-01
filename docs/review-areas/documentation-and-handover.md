# Documentation and handover

## Why this matters at early stage

This area answers one question: **what happens when a person becomes unavailable?**

At early stage the answer is often "we would be in serious trouble", and that is a business risk with a technical remedy. It is also the area founders most consistently underrate, because everything works fine while the person who built it is still there. The cost only appears at the exact moment it is most expensive to pay — during a handover, a departure, or an incident.

Two related but distinct concerns:

- **Knowledge** — can someone else understand and change this system?
- **Control** — does the founder actually own the accounts, code, and domain?

The second is more urgent and much less discussed. A founder who does not own their cloud account or domain registration does not fully own their product, regardless of what the contract says. This should be checked early in every review.

Documentation here means the minimum that survives a person leaving. Not a wiki. Five documents, honestly maintained, beat fifty stale ones.

## Context questions

- Who built this, and who maintains it now?
- Has anyone left who held knowledge nobody else has?
- Do you personally own and can you access: the code repository, cloud accounts, domain registration, third-party service accounts, app store listings?
- If your current developer became unavailable tomorrow, what would you do?
- What documentation exists? When was it last accurate?
- Could a new engineer set the project up locally from written instructions alone?
- How long would you expect a new engineer to take to make their first useful change?
- Are there decisions in the code whose reasoning only exists in someone's head?
- Are there parts you have been told not to touch?

## Evidence to request

- Whatever documentation exists — README, wiki, notes, Notion pages, recorded walkthroughs.
- Repository access, to attempt local setup from the written instructions.
- A list of accounts and services with a description of who holds ownership and admin rights.
- Any handover documents from previous contractors.
- Onboarding notes, if anyone has been onboarded before.

## Practical checks

**Attempt the local setup, following only the written instructions.** This is the single most informative check in this area. Note every undocumented step, missing environment variable, required tool version, and required external service. The result is both a finding and a ready-made improvement to the setup document.

**Check ownership and access, concretely.** For each of: source repository, cloud account, domain registrar, DNS, email provider, payment processor, error tracking, analytics, app store accounts — who is the account owner, who has admin, and can the founder recover access if the other party disappears? Look for services registered to a contractor's personal email, domains in someone else's registrar account, cloud accounts where the founder is not the root owner, and repositories under a personal account rather than an organisation. These are common and each one is a real dependency on goodwill.

**Check the bus factor per area.** For each significant part of the system, who understands it? An area understood by exactly one unavailable person is a finding whether or not it is currently causing problems.

**Check whether documentation matches reality.** Stale documentation is worse than none, because it produces confident mistakes. Spot-check a few claims against the code. Note which parts are accurate — that is useful too.

**Check for decision records.** Not formal ADRs necessarily, but *some* record of why non-obvious choices were made. Without them, the next engineer either preserves a constraint that no longer exists or removes one that still matters. Both are expensive.

**Check operational knowledge specifically.** Deployment steps, how to roll back, how to restore a backup, who to contact at each vendor, what to do when the nightly job fails, how to reset a customer's account. This is the knowledge most likely to be needed under time pressure and least likely to be written down.

**Check what a new hire would face.** Given the current state, estimate the time to a first useful change. Then identify the two or three things that would most reduce it. For a founder about to hire, this is often the most immediately actionable output of the whole review — engineer onboarding time has a directly calculable cost.

**Check customer-facing knowledge.** Is there anything only one person knows about how specific customers use the product, custom configurations, or promises made? This gets lost in handovers and surfaces later as a broken commitment.

## Common warning signals

- README containing only the framework's generated boilerplate.
- Setup instructions that do not work.
- Undocumented required environment variables.
- Services or domains registered to a contractor's personal account.
- Cloud account where the founder is not the owner.
- Repository under an individual's personal account rather than an organisation.
- No record of how to restore a backup or roll back a release.
- A component only one person can operate.
- Documentation whose last update predates significant changes.
- No list of third-party vendors and what each is for.
- Non-obvious code with no explanation and no tests, and nobody available who wrote it.
- Verbal-only knowledge of a customer commitment.

## Stage-appropriate tradeoffs

| Choice | Reasonable early | Becomes a problem when |
| --- | --- | --- |
| Documentation limited to a good README | Yes | A second person joins, or handover approaches |
| No architecture diagram | Yes, if the system is small and traceable | Someone new must understand it, or it stops being small |
| Knowledge in one head | Tolerable, if that person is the founder | That person is a contractor, or the founder is not technical |
| No decision records | Yes | Choices start being questioned or accidentally reverted |
| Informal operational knowledge | Yes | Recovery depends on it, or the holder takes leave |
| Founder not owning every account | No, even early | Immediately — this is cheap to fix now and expensive later |

## Example findings

> **Local setup cannot be completed from the written instructions.** Following the README from a fresh clone, the application failed to start: three environment variables are required but undocumented (`STORAGE_BUCKET`, `WEBHOOK_SIGNING_KEY`, `REDIS_URL`), the database requires a manual `createdb` and seed step, and a Node version newer than the one specified is needed. A new engineer would lose most of their first day. Recommend updating the README and adding an example environment file with placeholder values. `Next`, effort `S` — directly relevant given a hire is planned within six weeks. Confidence: `High`, reproduced.

> **Two third-party services are registered to a former contractor's personal email address.** The error tracking and email delivery accounts list an address not belonging to anyone currently involved. Account recovery would depend on that person's cooperation. Recommend transferring ownership to a founder-controlled address, and reviewing every vendor account for the same pattern. `Now`, effort `S`. Confidence: `Medium` — based on account metadata described by the founder, not verified directly.

> **No record exists of how to restore a backup or roll back a release.** Both procedures are held verbally by the founder. If they were unavailable during an incident, nobody else could recover the system. Recommend writing both down as numbered steps in the repository, and validating them by following them once. This pairs naturally with the restore test in `PRR-004`. `Now`, effort `XS`. Confidence: `High`.

> **The API integration module has no available author and no documentation.** `src/integrations/` was written by a contractor no longer contactable and handles two customer-facing integrations. It has no comments, no tests, and is not described anywhere. It is not currently failing, but an integration bug would have no owner. Recommend the incoming engineer produce a written walkthrough of this module in their first month, while there is no pressure. `Next`, effort `M`. Confidence: `Medium`.

> **The product walkthrough recording is a genuine asset.** The founder maintains a 20-minute screen recording explaining what the product does and how customers use it. This is unusually useful for onboarding and worth keeping current. `Informational`. Confidence: `High`.

## When to involve a specialist

- A contractual or legal dispute over IP ownership or account control — that is a legal question.
- Verification of code ownership and licensing for an investment or acquisition process.
- Regulated documentation requirements (validated systems, medical devices, financial reporting).
- A large-scale handover from an agency, where a structured transition plan is warranted.

## References

- [Architecture Decision Records](https://adr.github.io/) — lightweight decision records; a plain text file per decision is enough.
- [Diátaxis documentation framework](https://diataxis.fr/) — clear separation of tutorials, how-to, reference, and explanation.
- [GitHub: transferring repository ownership](https://docs.github.com/en/repositories/creating-and-managing-repositories/transferring-a-repository) — relevant when repositories sit under a personal account.
