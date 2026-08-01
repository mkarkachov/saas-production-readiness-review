<!--
TEMPLATE: Executive summary

Audience: a non-technical or semi-technical founder. This is the document they
will read, forward, and act on. Keep it to one or two pages.

Rules for this document:
- Plain English. No jargon. If a technical term is unavoidable, define it inline.
- Lead with decisions, not findings.
- Give the cost of inaction alongside the cost of action.
- Say what is fine. A report with no good news is not credible.
- Never contradict the technical findings. If confidence is Low there, say
  "we are not sure yet" here.
- No score. If you feel the urge to add one, write a sentence instead.

Write this AFTER the technical findings, not before. Delete all HTML comments.
-->

# Production readiness review — executive summary

**Product:** \<Name\>
**Prepared for:** \<Founder name\>
**Reviewer:** \<Name\>
**Date:** \<YYYY-MM-DD\>
**Scope reference:** \<link or version of the scope agreement\>

## What this is, and what it is not

This is an independent engineering review of \<product\>, based on \<what was
examined\> over \<N\> days.

It is **not** a penetration test, a security audit, a compliance certification,
or legal advice. It does not guarantee that the product is secure, compliant,
scalable, or free of data loss risk. Where a specialist is needed, this report
says so.

## The short version

<!-- Three to five sentences. If the founder read only this section, what must
they know? Name the single most important thing first. -->

\<Example: the product is in reasonable condition for its stage. There is one
issue I would fix before onboarding another customer — the export feature does
not appear to check which company is asking for the data. Beyond that, the main
risk is that too much depends on one person: backups have never been tested and
nothing is written down. Neither is expensive to fix. The code itself is in
better shape than is typical for a product built this quickly.\>

## What is working well

<!-- Genuine, specific, not padding. Founders need to know what NOT to spend
money on. -->

- \<Specific thing, and why it matters.\>
- \<Specific thing, and why it matters.\>

## What needs attention before \<the decision\>

<!-- Tie each item to the founder's actual decision: launching, hiring, signing
a customer. Keep this list to three to five items. Use plain language and give
the consequence of doing nothing. -->

### 1. \<Plain-language title\>

**What it is:** \<one or two sentences, no jargon\>

**Why it matters:** \<the business consequence, concretely\>

**If nothing is done:** \<what could happen, honestly stated\>

**Effort:** \<about half a day / a couple of days / a week\>

**Reference:** \<PRR-001\>

### 2. \<Plain-language title\>

**What it is:** \<...\>

**Why it matters:** \<...\>

**If nothing is done:** \<...\>

**Effort:** \<...\>

**Reference:** \<PRR-00N\>

## What can wait

<!-- Real issues that are not urgent. Say why they can wait, and what would
change that. This is where you demonstrate judgement rather than thoroughness. -->

- **\<Title\>** — \<one sentence\>. Worth doing \<when\>, because \<trigger\>. \<PRR-00N\>

## Decisions that look right for now

<!-- Things that would be findings in a larger company but are sensible here.
Naming them stops the founder worrying about the wrong things, and stops someone
else pressuring them to "fix" something that is not broken. -->

- **\<Choice\>** — reasonable at this stage. Revisit when \<specific trigger\>. \<PRR-00N\>

## Where I could not reach a conclusion

<!-- Honest gaps. Say what evidence would resolve each one. -->

- **\<Topic\>** — \<why it could not be assessed\>. \<What would resolve it.\> \<PRR-00N\>

## Where you need someone else

<!-- Specialist referrals, with the reason. Be clear that this is a boundary of
competence or activity type, not a formality. -->

- **\<Penetration test / privacy counsel / other\>** — \<why, and what question it would answer\>.

## Suggested order of work

<!-- Keep Now short. Three to five items for a small team. -->

| When | What | Effort |
| --- | --- | --- |
| Now (next 2 weeks) | \<item\> | \<XS/S/M\> |
| Next (1–3 months) | \<item\> | \<...\> |
| Later | \<item\> | \<...\> |

Full detail in the remediation roadmap.

## What this review could not cover

<!-- Repeat the material limitations here, briefly. The founder should not have
to read the appendix to learn what was not examined. -->

- \<Systems not examined and why.\>
- \<Assumptions the conclusions depend on.\>
- \<Anything only verifiable in production.\>

---

Detailed findings, evidence, and verification steps are in the accompanying
technical findings document. The risk register tracks all \<N\> findings.
