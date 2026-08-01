# Observability and operations

## Why this matters at early stage

The question is not "do you have dashboards?" It is: **if a customer hit an error five minutes ago, would you know, and could you find out what happened?**

At early stage, the most expensive failures are silent ones. A payment webhook stops arriving, a background job stops running, an integration starts returning errors — and nobody notices for three weeks, until a customer mentions it. The cost is not the outage; it is the trust, and the archaeology needed to reconstruct what was lost.

The good news is that this area has the best cost-to-benefit ratio in the whole review. Error tracking takes an afternoon to set up and changes how quickly a founder learns about problems. It is also an *enabler*: without it, you cannot tell whether any other fix worked, which is why it usually sequences early in a roadmap.

## Context questions

- If a user hit an error right now, would you know? How?
- Where do you look first when something seems wrong?
- What monitoring or alerting exists? Who receives alerts?
- How do you usually find out about problems — tooling, or customers telling you?
- Can you answer "what did this specific customer do last Tuesday?"
- Have you had a problem that went unnoticed for a while? What was it, and how did you eventually find it?
- How do you handle a customer reporting something you cannot reproduce?
- Does anyone log into production to inspect or fix data? How often, and is it recorded?

## Evidence to request

- Logging configuration and a small sample of **redacted** log lines.
- Error tracking service configuration, if any.
- Monitoring and alerting configuration.
- Health check endpoint definitions.
- A description of the runbook or troubleshooting process, if one exists.
- A list of who receives alerts and through which channel.

## Practical checks

**Check for error tracking.** Not logs — actual error aggregation with notification. Then check the harder question: does it capture *frontend* errors too? Many products track server errors and are entirely blind to the browser, where a large share of user-visible failures occur.

**Check log quality, not log volume.** Useful logs have: a timestamp, a severity, a request or correlation identifier, enough context to identify which user and which operation, and no personal data or secrets. Look for logs that say `Error occurred` with no context — technically present, operationally useless.

**Check whether logs are searchable and retained.** Logs that exist only in a platform's ephemeral console, retained for a few hours, cannot support diagnosing something a customer reports two days later. Retention should be long enough to cover the gap between a problem happening and a customer mentioning it — usually a week minimum, and often longer than founders assume.

**Check for silent failure paths.** Search for `catch` blocks that swallow errors. Then check the specific high-risk ones: webhook handlers, background jobs, scheduled tasks, retry loops, and third-party integration calls. A swallowed error in a webhook handler is invisible data loss.

**Check alerting for signal quality.** Are there alerts? Do they go to a channel someone actually reads? Are they actionable, or is there a wall of noise that has been muted? Muted alerts are worse than no alerts, because they create a false belief that the system is watched.

**Check that the absence of events is detectable.** Most early setups alert on bad things happening. Almost none alert on good things stopping. If the nightly job stops running, or webhooks stop arriving, is there anything that would notice? A dead-man's-switch is cheap and covers a failure class that error tracking cannot.

**Check what a support request looks like.** Given "customer X says the export was wrong on Tuesday", walk through how the team would investigate. This traces observability against a real need rather than against a checklist, and usually finds the gaps quickly.

**Check for manual production intervention.** How often does someone connect to production to fix data? Is it recorded? This is normal early and not inherently a finding — but unrecorded manual changes make later diagnosis unreliable, because the data no longer reflects what the code did.

**Check the operational basics.** Is there a health check, and does it actually verify dependencies? Is uptime monitored externally? Is there any record of deploys, so an incident can be correlated with a release? Deploy-time correlation is one of the highest-value, lowest-effort diagnostic tools available.

## Common warning signals

- No error tracking; problems discovered via customer reports.
- Frontend errors not captured at all.
- Log retention under a day, or unknown.
- Logs with no request or user correlation.
- `catch` blocks that swallow errors in webhook or job handlers.
- Alerts routed to a channel nobody monitors, or muted.
- No detection for scheduled work that stops running.
- Health check returning `200` without checking dependencies.
- Personal data or tokens present in logs.
- No record of deploys, making incident correlation guesswork.
- Frequent undocumented manual production data edits.
- "We'd notice because we use it ourselves" as the monitoring strategy.

## Stage-appropriate tradeoffs

| Choice | Reasonable early | Becomes a problem when |
| --- | --- | --- |
| Hosted error tracking free tier | Yes, strongly recommended | Volume exceeds the tier and sampling hides real issues |
| Platform-provided logs only | Tolerable | Retention is too short to diagnose reported problems |
| No metrics dashboards | Yes | Capacity or performance questions become recurring |
| Alerts to a personal messaging channel | Yes | More than one person needs to respond, or alert volume grows |
| No distributed tracing | Yes | The system genuinely spans several services |
| No formal on-call | Yes | Customers expect response times |
| No audit log of admin actions | Sometimes | Customers ask who changed something, or the team grows |

## Example findings

> **There is no error tracking; problems are currently discovered when customers report them.** No error aggregation service is configured, and server logs are held in the platform console with default retention. The founder described learning about two recent issues from customer emails. This means the time between a failure and its discovery is unbounded, and it also means the effect of any other fix in this report cannot be measured. Recommend adding a hosted error tracker covering both server and browser errors — an afternoon's work on a free tier. `Now`, effort `XS`. This is the highest-leverage single item in this review. Confidence: `High`.

> **The payment webhook handler swallows errors.** `src/webhooks/payments.ts:22–34` wraps processing in a `try/catch` that logs to stdout and returns `200`. Returning `200` tells the provider the event was handled, so it will not be retried. A processing failure would therefore result in a permanently missed payment event, with no alert. Recommend returning a non-`2xx` status on failure so the provider retries, and reporting the error to a tracker. `Now`, effort `XS`. Confidence: `High` on the code; no evidence that an event has actually been missed.

> **Nothing would detect the nightly job stopping.** The job's failure mode is silent (see the reliability area). Recommend a dead-man's-switch: the job reports completion to a monitoring endpoint, which alerts if a report does not arrive within the expected window. `Next`, effort `XS`. Confidence: `High`.

> **Log retention could not be confirmed.** Logging goes to the hosting platform's aggregator; the founder was unsure of the retention setting and I did not have console access. If retention is under 24 hours, diagnosing customer-reported issues will often be impossible. Recommend checking and setting it to at least 7 days. Status: `Insufficient evidence`, effort `XS` to resolve. Confidence: `Low`.

> **Uptime monitoring is in place and appropriately configured.** An external check runs every minute against the application's health endpoint and notifies the founder's phone on failure. The endpoint verifies database connectivity rather than returning a static response. Appropriate for this stage. `Informational`. Confidence: `High`.

## When to involve a specialist

- Meaningful SLOs must be defined against a contractual commitment.
- Observability costs have grown large enough to need deliberate sampling and retention design.
- A performance problem needs profiling or tracing infrastructure beyond the review's access.
- Regulated audit logging requirements apply (retention, immutability, access records) — these are compliance requirements, not engineering preferences.

## References

- [Google SRE Book, Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/) — the four golden signals, applied proportionately.
- [OpenTelemetry](https://opentelemetry.io/docs/) — vendor-neutral instrumentation; worth adopting early to keep options open.
- [OWASP Logging Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html) — what to log and what never to log.
