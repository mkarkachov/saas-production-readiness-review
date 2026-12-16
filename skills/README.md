# Agent skills

Instructions that let an AI coding agent run part of this methodology against a repository.

## Production readiness review

[`production-readiness-review/SKILL.md`](./production-readiness-review/SKILL.md) tells an agent how to review the repository it is working in and write an evidence log, technical findings, and a risk register in this toolkit's format.

What it does:

- reads the repository and its Git history, and changes nothing outside an output directory;
- covers three review areas whose evidence lives mostly in a repository: AI-assisted development, testing and release confidence, and documentation and handover;
- separates observation from interpretation, records confidence, and uses `Insufficient evidence` when the repository cannot answer the question;
- validates the register with [`scripts/validate-risk-register.mjs`](../scripts/validate-risk-register.mjs).

What it does not do:

- run the product, its tests, or anything on a network, unless you agree to a specific command;
- assess backups, monitoring, cloud cost, or anything else that needs console access or a conversation;
- replace a human reviewer. The report states that it was produced by an unattended agent, and its findings are a starting point for someone who can check them.

The security boundary in [scope and limitations](../docs/scope-and-limitations.md) applies in full: this is not a penetration test, a security audit, or a certification.

## Running it

You need a local checkout of this toolkit and an AI coding agent that can read files and run read-only shell commands. Node 18 or newer is needed for the validation step.

1. Clone this repository somewhere outside the product you want to review.
2. Open your agent in the root of the product repository.
3. Ask it:

   ```text
   Read <path to toolkit>/skills/production-readiness-review/SKILL.md and follow it for this repository.
   ```

4. Answer its five context questions. They decide what counts as urgent, so a review without them is weaker.

The agent writes its output to `readiness-review-YYYY-MM-DD/` in the product repository unless you name another directory. Nothing is committed.

Agents that load skills from a directory can use `production-readiness-review/` as one. Link the directory rather than copying it: the skill finds the rest of the toolkit through its own location, and asks for the path if it cannot.

## Before you point it at code

Running the skill sends the repository's contents to whichever AI tool the agent uses. Use it on code you own, or on code whose owner has agreed to that. See [evidence handling](../docs/evidence-handling.md).

## Reading the result

Treat the output as a first pass by a careful junior reviewer:

- Check the `Now` findings against the code yourself before acting on them.
- A finding at `Low` confidence is a request for evidence, not a conclusion.
- The agent cannot see what the team does outside the repository. Where a finding says so, the answer is usually a five-minute conversation.
