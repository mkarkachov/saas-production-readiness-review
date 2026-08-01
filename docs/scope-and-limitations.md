# Scope and limitations

This document defines what a production readiness review is, what it is not, and where its boundaries sit. Read it before using anything else in this repository. It exists to prevent a specific, common, and expensive misunderstanding: a founder believing a technical review has told them they are secure or compliant.

## What the review is

An evidence-based, time-boxed, read-only technical assessment of an early-stage SaaS product, producing:

- a plain-English explanation of the product's current technical condition;
- a prioritised set of findings with evidence, confidence, and verification steps;
- recommendations sequenced as `Now`, `Next`, and `Later`;
- an explicit list of what could not be assessed and why.

It is an engineering opinion informed by observed artefacts. That is a genuinely useful thing. It is not a guarantee, and it is not a substitute for the specialised activities listed below.

## What the review is not

### Not a penetration test

A penetration test attempts to exploit a running system to prove that a vulnerability is real and reachable. This review reads code and configuration and reasons about what is likely. It does not:

- attack, fuzz, or attempt to bypass authentication;
- test for exploitability or chain vulnerabilities;
- probe production infrastructure;
- confirm that an apparent weakness is actually exploitable.

A finding here may say "this pattern commonly leads to cross-tenant data access". Only testing can say "an attacker can read another tenant's data". If exploitability matters to a commercial decision, a penetration test is the correct next step — and it should be scoped and performed by a specialist.

### Not a security audit or certification

No output of this toolkit constitutes certification, attestation, or a formal audit opinion. Nothing here is a SOC 2 report, an ISO 27001 assessment, an ASVS verification at any level, or an equivalent. Security-related review areas cover baseline engineering hygiene — the things a competent engineering team would expect to be in place — and say so at the top of each file.

### Not a compliance or privacy law review

Data-related content in this toolkit is an engineering baseline: where personal data lives, who can reach it, whether it is encrypted in transit, whether deletion is possible. It does not determine:

- lawful basis for processing under GDPR or comparable regimes;
- whether cross-border transfer mechanisms are valid;
- whether a Data Processing Agreement is adequate;
- whether a breach triggers a notification duty, or on what timeline;
- sector-specific obligations (health, payments, education, financial services).

Those are legal questions. They require a qualified privacy or compliance professional. A review can identify that a question exists and how urgent it looks; it cannot answer it.

### Not formal technical due diligence

Investor-facing due diligence has different standards, a different liability profile, and usually a different scope — including team assessment, IP ownership verification, and contractual review. This toolkit can help a founder prepare, and its outputs may be useful inputs. It is not a diligence report and should not be presented as one.

### Not a code quality certification or a rewrite proposal

The review does not grade code. It identifies where the current structure will make specific, likely, near-term changes slow or risky. A recommendation to restructure something is always tied to a concrete cost being paid now or imminently — never to a preference about architecture fashion.

### Not a performance benchmark

Unless load testing is explicitly in scope and instrumented, statements about capacity are inferences, not measurements, and are labelled with confidence accordingly.

## Guarantees explicitly not offered

Using this toolkit does not guarantee, promise, or imply:

- security or the absence of vulnerabilities;
- regulatory or contractual compliance;
- scalability to any particular load;
- any uptime or availability level;
- readiness to pass investor diligence;
- absence of data loss;
- fitness for any particular purpose.

Software can be reviewed thoroughly and still fail. A review reduces the probability of being surprised. It does not remove risk, and any reviewer who says otherwise is selling something.

## Access boundaries

The default posture is **least privilege and read-only**:

- read-only repository access, preferably to a specific branch or a snapshot;
- redacted configuration — variable names and structure, not values;
- read-only or summarised infrastructure and billing views;
- no production database access;
- no production write or deploy permissions;
- no access to real customer personal data;
- no credentials of any kind shared over chat or email.

If a founder offers broader access, decline the parts that are not needed. Full details in [evidence handling](./evidence-handling.md).

## Depth is bounded by time and evidence

A review is time-boxed. Within that box, depth is traded against breadth, and the trade is a scoping decision the founder participates in. Two honest outcomes are possible and both should be reported:

- **Coverage without depth** — every area touched, several at `Low` confidence.
- **Depth without coverage** — a few areas examined properly, others explicitly not assessed.

The failure mode to avoid is pretending to have achieved both.

## Recording limitations

Every finding carries a `limitations` field, and every report carries a limitations section. Useful entries include:

- evidence that was requested but not provided;
- systems named as in scope but not reachable;
- behaviour that could only be confirmed in production;
- reliance on a single verbal account with no corroborating artefact;
- areas skipped for time, with the reason.

A report with an empty limitations section is either a very unusual engagement or an incomplete piece of work.

## Related

- [DISCLAIMER.md](../DISCLAIMER.md) — repository-level disclaimer.
- [Methodology](./methodology.md) — how the review is performed.
- [Finding data model](./finding-data-model.md) — allowed field values, including confidence.
