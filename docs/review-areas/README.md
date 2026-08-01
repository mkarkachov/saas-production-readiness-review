# Review areas

Ten areas. Each is a lens, not a checklist to complete — a review typically goes deep on three or four and touches the rest.

| Area | Core question |
| --- | --- |
| [Architecture](./architecture.md) | Does the shape of the system match what the product needs next? |
| [Codebase maintainability](./codebase-maintainability.md) | How expensive is the next change? |
| [Authentication and authorization](./authentication-and-authorization.md) | Can users only reach what they should? |
| [Data and privacy baseline](./data-and-privacy-baseline.md) | Where is the data, who can reach it, can it be recovered and deleted? |
| [Reliability and recovery](./reliability-and-recovery.md) | What happens when it breaks, and can you get back? |
| [Observability and operations](./observability-and-operations.md) | Would you know if it were broken right now? |
| [Testing and release confidence](./testing-and-release-confidence.md) | Can you ship without holding your breath? |
| [Cloud and third-party costs](./cloud-and-third-party-costs.md) | Will the bill scale with revenue or ahead of it? |
| [Documentation and handover](./documentation-and-handover.md) | What happens when a person leaves? |
| [AI-assisted development](./ai-assisted-development.md) | Are the guardrails around fast generation adequate? |

## Structure of each document

Every area document follows the same shape:

1. **Why it matters at early stage** — the concrete cost, not a principle.
2. **Context questions** — what to establish before judging anything.
3. **Evidence to request** — least privilege, read-only.
4. **Practical checks** — what to actually look at.
5. **Warning signals** — patterns worth investigating, not verdicts.
6. **Stage-appropriate tradeoffs** — what is fine now and when it stops being fine.
7. **Example findings** — wording that is accurate without being alarmist.
8. **When to involve a specialist**.
9. **References**.

## Choosing areas

Let the founder's decision trigger drive selection:

| Trigger | Usually prioritise |
| --- | --- |
| Public launch | Auth, reliability, observability, release confidence |
| First engineering hire | Maintainability, documentation, testing, architecture |
| Larger or enterprise customer | Auth, data baseline, reliability, observability |
| Taking over from a contractor | Documentation, handover, maintainability, AI-assisted development |
| Costs rising | Costs, architecture, observability |
| Preparing for investment | Architecture, maintainability, data baseline, documentation |
| Something broke | Reliability, observability, testing |

Deliberately skipping an area and saying so beats covering all ten at `Low` confidence.

## Note on security content

Areas touching security — [authentication and authorization](./authentication-and-authorization.md) and [data and privacy baseline](./data-and-privacy-baseline.md) in particular — are **baseline engineering review material, not a penetration test, security audit, or compliance certification**. See [scope and limitations](../scope-and-limitations.md).
