# Executive summary — Onboardly (synthetic)

> This is a synthetic reference scenario based on common engineering patterns. It does not describe or reproduce a specific client system.

**Prepared for:** the founder
**Reviewer:** fictional independent reviewer
**Date:** 2026-03-16
**Scope reference:** [`product-context.md`](./product-context.md), version 1.1

## What this is, and what it is not

This is an independent engineering review of Onboardly, based on read-only access to the code, hosting configuration, and cost summaries over six working days.

It is **not** a penetration test, a security audit, a compliance certification, or legal advice. It does not guarantee that the product is secure, compliant, scalable, or free from data loss risk. Two things in this report need someone other than me, and I have said which.

## The short version

The review found working controls around document storage and the merge path, alongside one authorization issue that needs attention before the larger practice is onboarded.

There is one problem I would fix before you onboard the larger practice you are talking to. The client export feature does not appear to check which practice is asking for the data. On my reading of the code, a user at one practice could request another practice's client list. I have not proved that — proving it would need a different kind of test — but the code does not contain the check I would expect. It is about an hour of work to fix.

Beyond that, the pattern is consistency rather than crisis: too much depends on you personally, and too little is visible. Your backups have never been tested, you would only learn about most errors when a customer emails you, and nothing about how to deploy or recover the system is written down. None of that is expensive. The whole urgent list is about three days of work.

For the hire: I would fix the urgent items yourself first, then hand the new engineer two specific pieces of work that will teach them the system while making it safer. That is set out in the roadmap.

## What is working well

- **Document storage has two relevant controls.** The reviewed bucket policy marks uploaded files private, and the download endpoint checks the requesting user's practice before issuing a time-limited URL. No finding was raised from this path.
- **Automated checks are required before merge.** The CI definition runs lint, type checking, and tests, and the reviewed branch-protection settings require those checks to pass before code reaches `main`.
- **Sign-in is delegated to a managed provider.** The reviewed application and provider settings include secure cookie flags, email verification, and a 24-hour token lifetime with refresh. No finding was raised from the settings reviewed.
- **The rollback path has been used.** The founder reported two successful platform reverts. This reduces the impact of some failed releases; it does not test integrations, configuration, or migrations before production.
- **The cost summary shows bounded fixed costs.** Hosting and database costs are a modest share of revenue in the three months reviewed, with one metered exception noted below.

## What needs attention before you onboard the larger practice

### 1. The client export does not check which practice is asking

**What it is:** When a user downloads a client list, the request itself says which practice the data is for, and the system does not check that against who is logged in.

**Why it matters:** This is the one thing you told me the product must never get wrong. It goes to the centre of what your customers are buying.

**If nothing is done:** One practice could see another practice's client information. If that happened with a customer of the size you are discussing, it would be a conversation you do not want to have.

**Effort:** About an hour.

**Reference:** `PRR-001`

### 2. Your backups have never been restored

**What it is:** The database is backed up daily. Nobody has ever tried restoring one, so nobody knows whether it works, how long it takes, or whether the data comes back intact.

**Why it matters:** A backup you have not restored is a hope, not a safeguard. Separately, daily backups mean you could lose up to a day of your customers' work — and some of it, like a note about a phone call, could not be recreated.

**If nothing is done:** In the event you actually need a restore, you would be finding out how it works under maximum pressure, possibly with a customer waiting.

**Effort:** Half a day, including writing down the steps. Reducing the data loss window to minutes is a configuration change on your existing database.

**Reference:** `PRR-004`

### 3. You only find out about errors when a customer tells you

**What it is:** There is nothing watching for errors. Your uptime check tells you if the whole site is down; it tells you nothing if one customer's uploads are failing.

**Why it matters:** The two recent problems you mentioned both reached you by email. You do not know how long they had been happening.

**If nothing is done:** Customers keep being the ones who notice. It also means neither you nor I can tell whether any other fix in this report actually worked.

**Effort:** An afternoon. The free tier of a hosted service is enough at your size.

**Reference:** `PRR-003`

### 4. The document extraction cost has no ceiling

**What it is:** When document extraction fails, the system retries forever, and every attempt is billed. There is also no limit on how many documents one practice can send in a day.

**Why it matters:** One unreadable file, or one customer uploading a backlog, could produce a bill far larger than you expect.

**If nothing is done:** Probably nothing, most months. The concern is that the worst case has no upper bound, and you would not learn about it until the invoice arrived.

**Effort:** A day, plus ten minutes to set up billing alerts — which is worth doing regardless.

**Reference:** `PRR-005`

## What can wait, but should happen before the engineer starts

- **Nobody could set this project up from your written instructions.** I tried; it does not work. Three settings are undocumented, the database setup is missing, and the version requirements are wrong. Your new engineer would spend their first day rediscovering all of it. Half a day of your time now saves a day of theirs. `PRR-006`

- **How the system separates practices depends on you remembering.** The check that keeps practices apart is written out by hand in 23 different places. It is currently correct in 22 of them — item 1 above is the twenty-third. Making the system enforce it, rather than relying on memory, is a good first project for the new engineer. It teaches them your data layer and it permanently closes the gap. `PRR-002`

- **Client names and contact details are being written into your logs.** Not passwords, and not visible externally, but it is a copy of customer data somewhere you are not tracking, and it means deleting a client does not fully delete them. Twenty minutes to fix while you are in the settings for item 3. `PRR-008`

- **Nothing tells your AI assistant the rules of this codebase.** You plan to keep building this way, which is fine. A short instruction file stating your rules — how practices are kept separate, no new libraries without asking, what needs your approval — makes the fixes in this report stick instead of quietly eroding. Half a day, and it keeps paying. `PRR-007`

## Decisions that look right for now

- **Deploying manually yourself.** Four steps, ten minutes, and you can roll back. Automating it would be tidier and would not solve a problem you have. Revisit when the new engineer starts and two people are deploying. `PRR-010`
- **No staging environment, for now.** The evidence reviewed does not make adding one a priority for the next two weeks. Revisit when integration, configuration, or migration changes need pre-production checks, or when the new engineer changes the release process.
- **One application, one database.** Do not let anyone talk you into splitting this up. It is not your constraint.

## Where I could not reach a conclusion

- **How long your logs are kept.** You were not sure and I did not have access. If it is under a day, diagnosing anything a customer reports will usually be impossible. Worth checking while you are in the console. `PRR-008`

- **Whether the notes field contains health information.** You mentioned three of your practices serve care-sector clients, and a note might record why a client's paperwork is delayed. If health details are being typed in there, stricter rules may apply than for ordinary business data. I cannot tell — I did not look at your customers' data, and you do not know either. This needs an answer, and it is not one I can give. `PRR-009`

## Where you need someone else

- **A privacy professional, for one narrow question.** "I have a free-text field where users might enter health information about individuals — what applies, and what should I change?" That is an hour of specialist time, not a project. Worth doing before you sell further into the care-sector segment.

- **A penetration tester, only if the larger practice asks for proof.** I can tell you the check appears to be missing in the code. I cannot prove whether it is exploitable, and if a customer's security questionnaire requires evidence rather than an opinion, that is a different exercise with a different specialist.

## Suggested order of work

| When | What | Effort |
| --- | --- | --- |
| Now | Fix the export practice check (`PRR-001`) | 1 hour |
| Now | Add error tracking; check log retention (`PRR-003`) | Half a day |
| Now | Test a restore, write it down, enable point-in-time recovery (`PRR-004`) | Half a day |
| Now | Cap extraction retries; add billing alerts (`PRR-005`) | 1 day |
| Next | Fix setup instructions and write operational steps (`PRR-006`) | 1–2 days |
| Next | Add the AI instruction file (`PRR-007`) | Half a day |
| Next | Stop logging request bodies (`PRR-008`) | 20 minutes |
| Next | Get the privacy question answered (`PRR-009`) | Specialist |
| Next | Make practice separation structural — new engineer's first project (`PRR-002`) | 1–2 weeks |
| Later | Automate deployment when there are two of you (`PRR-010`) | — |

Roughly three days of your own time in the `Now` column. Full detail in the [remediation roadmap](./remediation-roadmap.md).

## What this review could not cover

- Code structure and long-term maintainability were reviewed at a high level only, by agreement — the time went into the areas relevant to your two decisions. This is not a clean bill of health on the rest.
- I did not test anything by attacking it. Where I say a check appears to be missing, that is my reading of the code, not a demonstration.
- I could not see the two service accounts registered to your former contractor's email. You are transferring those, which resolves it.
- Your list of third-party services turned out to be missing two, which I found in the code. There may be others I did not find.
- I did not look at any customer data at any point, and I declined the database access you offered because it was not needed.

---

Full detail, evidence, and verification steps are in [`findings.md`](./findings.md). All ten findings are tracked in [`risk-register.csv`](./risk-register.csv).
