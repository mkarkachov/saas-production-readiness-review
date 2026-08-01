# Evidence handling

A review requires access to someone else's system. How that access is requested, used, and given up matters as much as the technical conclusions — and getting it wrong is the fastest way for a reviewer to become the incident.

Two principles: **least privilege** and **read-only by default**.

## Access ladder

Request the lowest rung that answers the question. Most reviews never need to go past rung 3.

| Rung | Access | Typical use |
| --- | --- | --- |
| 1 | Written answers and a guided walkthrough | Context, stage, history, decision triggers |
| 2 | Redacted artefacts sent to the reviewer (dependency manifests, CI config, variable *names*, architecture notes) | Broad orientation without any account access |
| 3 | Read-only repository access, scoped to specific repositories | Codebase, tests, CI, infrastructure-as-code |
| 4 | Read-only cloud/console viewer role, or exported redacted summaries | Infrastructure shape, backup configuration, cost breakdown |
| 5 | Read-only access to a non-production environment | Confirming runtime behaviour when static review is inconclusive |

## Never request or accept

- Production database credentials or query access.
- Production write, deploy, or IAM-modifying permissions.
- Access to real customer personal data.
- Shared or personal account credentials belonging to a team member.
- Secrets pasted into chat, email, tickets, or a document.
- Long-lived tokens where a short-lived one would do.

If a founder offers more than is needed — and they often will, because it is easier than scoping — decline the excess and say why. "I don't need production access to answer this, and not having it protects both of us" is a short conversation that establishes a lot.

If a real secret is disclosed accidentally, treat it as an incident: stop, tell the founder immediately, recommend rotation, do not store it, and note the rotation in the report as an open item.

## Requesting evidence

Ask for artefacts by name and purpose. Vague requests get vague responses, and a founder who does not know why you want something will reasonably hesitate.

A workable initial request list:

- repository read access to the main application repository, on a named branch;
- dependency manifests and lockfiles (already in the repository, but confirm which are current);
- CI/CD pipeline configuration;
- infrastructure definitions, or a description if infrastructure is managed by hand;
- environment variable and secret **names**, with values redacted;
- backup and retention configuration (a redacted console view is fine);
- a list of third-party services with what data each one receives;
- a 30-minute guided product walkthrough, recorded if the founder is comfortable;
- last three months of hosting and service costs, summarised by service;
- any existing architecture or onboarding notes, however rough.

Explain what each item is for. "Environment variable names, values redacted — I want to see how configuration is separated, not what the values are."

## Redaction expectations

Ask the founder to redact before sending, and be explicit about what redaction means:

- **Remove:** secret values, API keys, tokens, connection strings, private keys.
- **Remove:** customer names, email addresses, and any personal data — including in logs, tickets, and screenshots.
- **Remove or mask:** production hostnames, internal URLs, account identifiers.
- **Keep:** structure, variable names, error types, timings, code, configuration keys.

Real values are almost never needed to reach a conclusion. If a value genuinely matters, describe it instead: "the session cookie has `SameSite=Lax` and no `Secure` flag" carries the finding without carrying the cookie.

## The evidence log

Every artefact gets an entry in [the evidence log](../templates/evidence-log.md) with a stable `EV-##` identifier. Findings cite those identifiers. This is what makes a finding traceable months later, when the reviewer has forgotten and the founder has changed the code.

Log for each item: identifier, date received, what it is, how it was obtained, access level used, whether it was redacted, and where it is stored.

Log verbal statements too. A founder's account of how deployment works is evidence — just weaker evidence than a pipeline file, and the log should make that visible so confidence levels are defensible.

## Storage and retention

- Keep evidence in one location, encrypted at rest, access limited to people working on the review.
- Do not copy client code into a reviewer's personal projects, scratch directories, or notes tooling.
- Do not paste client code, configuration, or logs into third-party AI tools unless the founder has explicitly agreed in writing and the tool's data handling is understood. This is a common and avoidable confidentiality breach.
- Set a retention period in the scope document — 30 to 90 days after delivery is typical — and delete on schedule.
- Confirm deletion in writing, and note anything retained (usually only the final deliverables) and for how long.
- Revoke your own access when the review ends. Do not wait for the founder to remember.

## Working with contractors and previous developers

Often the person who built the system is no longer involved, or the relationship has soured. Some ground rules:

- Ask factual questions about the system, not opinions about people.
- Attribute nothing to an individual in the report. "The export handler does not check organisation" — not "the contractor forgot".
- If the founder asks the reviewer to assess whether they were badly served, redirect to the system: what state it is in, what it will cost to bring to where they need it. That is answerable with evidence. The other question is not.
- Verify who owns the code and the accounts. Missing access to a repository, domain, or cloud account is a genuine finding, and often an urgent one.

## Reporting hygiene

Deliverables end up in investor folders, shared drives, and email threads. Assume wide circulation:

- No credentials or secrets, even expired ones.
- No personal data.
- No customer names.
- Prefer relative file paths and line ranges over full URLs to private repositories.
- If a screenshot is needed, redact it before it goes into the document, not after.
- Keep the register free of anything that would be harmful if the CSV leaked — it is the most likely artefact to be forwarded.
