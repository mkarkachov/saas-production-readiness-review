<!--
TEMPLATE: Review scope agreement

Copy this file, fill it in, and get written confirmation from the client before
requesting any access. Everything in angle brackets is a placeholder. Delete
every HTML comment before sending.

The purpose of this document is to make scope, access, and exclusions explicit
so that neither party is surprised at delivery. Sections marked REQUIRED should
not be removed.
-->

# Review scope — <Product name>

| | |
| --- | --- |
| **Client** | \<Company or founder name\> |
| **Reviewer** | \<Name\> |
| **Version** | \<1.0\> |
| **Date** | \<YYYY-MM-DD\> |
| **Confirmed by client** | \<Name, date\> |

## 1. Why this review is happening

<!-- The decision trigger, in the founder's own words. This drives which areas
are prioritised. One paragraph. -->

\<Example: the founder intends to hire the first full-time engineer within six
weeks and wants to know what condition the codebase is in and what to fix
first.\>

## 2. Decision this review should support

<!-- Be concrete. "Improve quality" is not a decision. -->

\<Example: whether to fix known issues before hiring, and what to ask the new
engineer to work on in their first month.\>

## 3. Product stage and context

| Item | Value |
| --- | --- |
| Stage | \<prototype / early MVP / post-launch / scaling\> |
| Users | \<approximate number of organisations and paying customers\> |
| Team | \<who builds and maintains it today\> |
| Deadline | \<any fixed date, or "none"\> |

## Regulatory and contractual triggers

<!-- Record requests and summarised commitments, not copies of contracts or
customer documents. This identifies a handoff; it does not expand the review
into a compliance assessment. -->

| Trigger or customer request | Evidence/source | Deadline | Handoff required |
| --- | --- | --- | --- |
| \<SOC 2 / HIPAA-BAA / PCI DSS / DPA / other\> | \<founder statement / questionnaire / contract summary\> | \<date / unknown\> | \<specialist / none\> |

Recording a trigger does not mean that this review determines applicability,
compliance, certification, or audit readiness.

## 4. In scope — REQUIRED

<!-- Name systems and repositories explicitly. Anything not listed is out of
scope by default. -->

- \<Main application repository, branch `main`\>
- \<Hosting and database configuration, read-only view\>
- \<CI/CD configuration\>
- \<Third-party service inventory\>

### Review areas included

<!-- Pick from docs/review-areas/. Deliberately excluding areas is normal and
better than covering all ten superficially. Mark the depth for each. -->

| Area | Included | Depth |
| --- | --- | --- |
| Architecture | \<yes/no\> | \<overview / detailed\> |
| Codebase maintainability | \<yes/no\> | \<overview / detailed\> |
| Authentication and authorization | \<yes/no\> | \<overview / detailed\> |
| Data and privacy baseline | \<yes/no\> | \<overview / detailed\> |
| Reliability and recovery | \<yes/no\> | \<overview / detailed\> |
| Observability and operations | \<yes/no\> | \<overview / detailed\> |
| Testing and release confidence | \<yes/no\> | \<overview / detailed\> |
| Cloud and third-party costs | \<yes/no\> | \<overview / detailed\> |
| Documentation and handover | \<yes/no\> | \<overview / detailed\> |
| AI-assisted development | \<yes/no\> | \<overview / detailed\> |

## 5. Out of scope — REQUIRED

<!-- Keep the standard exclusions below. They are not negotiable downward
mid-engagement. Add client-specific exclusions underneath. -->

This review does **not** include:

- **Penetration testing** — no attack, exploitation, fuzzing, or attempt to bypass controls. Findings describe patterns; they do not prove exploitability.
- **Security audit or certification** — no attestation, no SOC 2, no ISO 27001, no ASVS verification.
- **Compliance or privacy law assessment** — no opinion on GDPR lawful basis, transfer mechanisms, DPAs, retention obligations, or breach notification duties.
- **Legal advice of any kind**, including IP ownership of generated code.
- **Formal technical due diligence** for investors.
- **Load or performance testing**, unless explicitly added below.
- **Remediation work** — the review identifies and recommends; it does not implement.
- **Verification that recommendations were carried out**, unless a re-check is separately agreed.

Client-specific exclusions:

- \<e.g. the marketing website repository\>
- \<e.g. the mobile application\>

## 6. Access being granted — REQUIRED

<!-- Least privilege, read-only. Do not request more than is needed. See
docs/evidence-handling.md. -->

| Access | Granted | Level | Notes |
| --- | --- | --- | --- |
| Source repository | \<yes/no\> | Read-only | \<repository, branch\> |
| CI configuration | \<yes/no\> | Read-only | |
| Cloud console | \<yes/no\> | Viewer | \<or "redacted exports only"\> |
| Non-production environment | \<yes/no\> | Read-only | |
| Cost summaries | \<yes/no\> | Redacted export | |
| Product walkthrough | \<yes/no\> | Guided session | |

Explicitly **not** granted and **not** requested:

- Production database access.
- Production write, deploy, or IAM-modifying permissions.
- Access to real customer personal data.
- Any credentials, tokens, or secret values.

## 7. Assumptions the review relies on

<!-- List everything you are taking on trust. Each of these becomes a stated
limitation in the report. -->

1. \<The repository provided reflects what is running in production.\>
2. \<The list of third-party services provided is complete.\>
3. \<No component exists outside the systems listed in section 4.\>

## 8. Deliverables

- Executive summary — plain English, for the founder.
- Technical findings — with evidence, interpretation, and verification steps.
- Risk register — CSV, validated against `schemas/risk-register.schema.json`.
- Remediation roadmap — sequenced as `Now`, `Next`, `Later`.
- A \<60–90\>-minute walkthrough session.

## 9. Timeline

| Milestone | Date |
| --- | --- |
| Access provisioned | \<YYYY-MM-DD\> |
| Evidence collection complete | \<YYYY-MM-DD\> |
| Draft delivered | \<YYYY-MM-DD\> |
| Walkthrough | \<YYYY-MM-DD\> |
| Final delivered | \<YYYY-MM-DD\> |

Effort is time-boxed to \<N\> days. Within that box, depth trades against
breadth; section 4 records the choice made.

## 10. Evidence handling and retention — REQUIRED

- Evidence is stored in \<location\>, encrypted at rest, accessible only to the reviewer.
- Client code, configuration, logs, and data will **not** be submitted to third-party AI tools.
- Evidence is deleted \<30 / 60 / 90\> days after final delivery; deletion is confirmed in writing.
- Reviewer access to all client systems is revoked at delivery.
- Deliverables are retained by the reviewer for \<period\> unless the client requests otherwise.

## 11. Confidentiality

\<Reference the NDA or confidentiality terms in force, or state that the
reviewer treats all client material as confidential by default.\>

## 12. Limitations acknowledgement — REQUIRED

The client acknowledges that this review:

- provides an engineering opinion based on the evidence available in the time agreed;
- does not guarantee security, compliance, scalability, uptime, absence of data loss, or readiness for investment;
- is not a penetration test, audit, certification, or legal opinion;
- may identify areas where a specialist is required, which is a recommendation and not an assessment of those areas.

---

**Client confirmation:** \<name\>, \<date\>

**Reviewer:** \<name\>, \<date\>
