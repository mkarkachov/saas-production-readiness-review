<!--
TEMPLATE: Evidence log

Copy this file and fill it in as evidence arrives — not at the end. Every
finding cites one or more EV-## identifiers from this log; that citation is what
makes a finding traceable months later.

Log verbal statements too. A founder's account is evidence, just weaker
evidence than an artefact, and recording it that way is what makes confidence
levels defensible.

Never record credentials, secret values, personal data, or customer names here.
Delete all HTML comments before sharing.
-->

# Evidence log — <Product name>

| | |
| --- | --- |
| **Reviewer** | \<Name\> |
| **Review period** | \<YYYY-MM-DD to YYYY-MM-DD\> |
| **Storage location** | \<where evidence is held\> |
| **Retention** | \<delete by YYYY-MM-DD\> |

## Access granted

<!-- Record what was granted, when, and when it was revoked. Note any
over-provisioning that was declined or reduced — it shows the boundary was
maintained deliberately. -->

| Date | System | Access level | Granted by | Revoked |
| --- | --- | --- | --- | --- |
| \<YYYY-MM-DD\> | \<repository name\> | Read-only, branch `main` | \<name\> | \<YYYY-MM-DD\> |
| \<YYYY-MM-DD\> | \<cloud console\> | Viewer | \<name\> | \<YYYY-MM-DD\> |

Access offered but declined as unnecessary:

- \<e.g. production database read access — not needed to answer the scoped questions\>

## Evidence items

<!--
Types: repository, configuration, artefact, console view, interview, walkthrough,
demonstration, document, command output.

Redacted: yes / no / n-a. If a redacted artefact still contained something
sensitive, say so and say what you did about it.
-->

| ID | Date | Type | Description | How obtained | Redacted | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| EV-01 | \<YYYY-MM-DD\> | Repository | \<Application source, commit `abc1234`\> | Read-only clone | n-a | \<Snapshot used for all code references\> |
| EV-02 | \<YYYY-MM-DD\> | Interview | \<Founder context conversation, 45 min\> | Video call, notes taken | n-a | \<Verbal only; no corroborating artefact\> |
| EV-03 | \<YYYY-MM-DD\> | Configuration | \<CI pipeline definition\> | From repository | n-a | |
| EV-04 | \<YYYY-MM-DD\> | Console view | \<Backup configuration, screenshot\> | Provided by client | yes | \<Account identifier masked before sending\> |
| EV-05 | \<YYYY-MM-DD\> | Command output | \<Test suite run from clean checkout\> | Reviewer's machine | n-a | \<Failure output recorded verbatim\> |
| EV-06 | \<YYYY-MM-DD\> | Document | \<Cost summary, 3 months by service\> | Provided by client | yes | \<Account identifiers removed by client\> |

## Evidence requested but not received

<!-- This table matters. Each row here is a limitation in the report and often
the reason a finding is recorded as Insufficient evidence. -->

| Item | Requested | Reason not received | Effect on the review |
| --- | --- | --- | --- |
| \<Log retention setting\> | \<YYYY-MM-DD\> | \<No console access; founder unsure\> | \<Cannot assess diagnostic capability; recorded as PRR-0NN, Insufficient evidence\> |

## Verbal statements relied upon

<!-- Statements that support a finding but have no artefact behind them.
Findings citing only these entries should generally be Low or Medium
confidence. -->

| ID | Date | Statement | Source | Corroborated by |
| --- | --- | --- | --- | --- |
| EV-02a | \<YYYY-MM-DD\> | \<"The nightly job is run by a cron entry on the app host."\> | Founder | \<Not corroborated — no crontab observed\> |

## Handling notes

- \<Any incident: a secret disclosed accidentally, what was done, whether rotation was recommended.\>
- \<Any material that was deleted immediately on receipt because it should not have been sent.\>

## Closure

| Action | Date | Confirmed by |
| --- | --- | --- |
| Reviewer access revoked | \<YYYY-MM-DD\> | \<name\> |
| Evidence deleted | \<YYYY-MM-DD\> | \<name\> |
| Deletion confirmed to client in writing | \<YYYY-MM-DD\> | \<name\> |

Retained after closure: \<final deliverables only / nothing\>.
