# Testing and release confidence

## Why this matters at early stage

Coverage percentage is close to meaningless at this stage. The useful question is: **can the team change something and know within a few minutes whether they broke the parts that matter?**

Test suites in fast-built products tend toward two failure modes, and they look opposite but have the same cause:

- **Nothing** — no tests, every release verified by clicking around, regressions reaching customers.
- **A lot of the wrong thing** — hundreds of generated unit tests asserting that a function calls a mock, with the actual money-and-data paths untested. High coverage numbers, low confidence.

The second is more common in AI-assisted codebases and is more misleading, because the numbers suggest safety. A reviewer should look at *what* is tested before looking at how much.

Release confidence matters more than tests alone. A team with modest tests, fast deploys, and reliable rollback often ships more safely than a team with a large suite and a manual, irreversible release process.

## Context questions

- What tests exist, and roughly what do they cover?
- How do you decide a change is safe to release?
- What is the last thing that broke in production? Would a test have caught it?
- How long does the test suite take? Do you wait for it?
- Are there tests you skip or ignore because they fail intermittently?
- How does code get from a developer's machine to production? How long does it take?
- Can you roll back? Have you actually done it?
- Is there a staging environment? Does it use real customer data?
- Which flows would be most damaging to break?

## Evidence to request

- Read-only repository access including test directories.
- CI configuration and recent run history.
- Test command output from a clean checkout, if it can be run locally.
- Coverage report, if one is generated.
- Deployment configuration or a written description of the release process.
- Migration files and the migration tooling's configuration.

## Practical checks

**Run the tests from a clean checkout.** Do they pass? Do they need undocumented setup, a running database, or environment variables nobody mentioned? A suite that only passes on the original author's machine is not usable by the next hire — and this is a common, quiet blocker on onboarding.

**Identify the critical paths, then check whether they are tested.** For most SaaS products: signup and login, the tenancy boundary, the core value-delivering action, billing, and anything irreversible (deletion, sending, charging). Coverage of these five matters far more than the overall percentage. A product with 20% coverage concentrated here is in better shape than one with 80% spread over utilities.

**Look at what the tests actually assert.** Read a sample. Signals of low-value tests: mocking the thing under test, asserting that a mock was called rather than that an outcome occurred, snapshot tests over large rendered output that get regenerated whenever they fail, and tests that would pass if the business rule were inverted.

**Check for authorization tests specifically.** Does any test assert that user A *cannot* read organisation B's data? Negative authorization tests are rare and disproportionately valuable — they are the only cheap, durable protection against reintroducing a cross-tenant flaw. Their absence is worth calling out even when authorization is currently correct.

**Check CI reality.** Does CI run on every change, or only on some branches? Can a failing build still be merged or deployed? Are lint and type checks part of it? CI that exists but is bypassed is a documentation problem masquerading as a process.

**Check flaky test handling.** Skipped tests, `.only`, retry-until-pass configuration, and "just re-run it" habits all erode the suite's value. Once a suite is untrusted, it stops being a gate regardless of what it contains.

**Check the release process end to end.** How many manual steps? Who can perform them? What happens if the person doing it is interrupted halfway? Is there a record of what was deployed when?

**Check rollback, including the database.** Application rollback is usually straightforward. Migration rollback usually is not. Look for destructive migrations — dropped columns, in-place renames, data transformations without a reverse — that make rollback impossible once traffic has written new data. The safe pattern (expand, migrate, contract) is worth recommending if a schema change is imminent.

**Check staging honestly.** Does it exist, is it used, and does it resemble production? A staging environment nobody deploys to is maintenance cost without benefit. A staging environment seeded with production data is a data protection concern — cross-reference [data and privacy baseline](./data-and-privacy-baseline.md).

## Common warning signals

- No tests on authentication, authorization, or billing.
- Coverage concentrated in utility functions and formatting helpers.
- Tests that mock the module under test.
- Snapshot tests as the primary form of assertion.
- Skipped or `.only` tests committed to the main branch.
- CI configured but not required for merge.
- Tests that need a manual database setup nobody documented.
- Destructive migrations with no reverse path.
- Deployment as a sequence of manual steps held in one person's memory.
- No record of what version is currently in production.
- "It worked locally" as the release gate.
- Generated tests asserting current behaviour without regard to whether that behaviour is correct.

## Stage-appropriate tradeoffs

| Choice | Reasonable early | Becomes a problem when |
| --- | --- | --- |
| Tests only on core flows | Yes, if the core flows are the right ones | Regressions reach customers, or refactoring stalls from fear |
| No end-to-end tests | Yes | The signup or purchase flow breaks silently more than once |
| Manual deploys by one person | Yes, if documented and repeatable | A second person deploys, or releases become frequent |
| No staging environment | Yes, with feature flags and fast rollback | Paying customers can see a broken release |
| Manual pre-release smoke check | Yes, if written down as a checklist | It is skipped under time pressure, which it will be |
| No load testing | Yes | A specific capacity commitment or a known traffic event exists |
| No formal QA | Yes | Regressions become a recurring customer complaint |

## Example findings

> **Test coverage is 34%, but the tenancy boundary is untested.** Existing tests concentrate on date formatting and validation helpers. There is no test asserting that a user of one organisation cannot read another organisation's records. Given that authorization is enforced per handler (see `PRR-001`), a negative authorization test on the shared query path would give durable protection against reintroducing the same flaw. Recommend three or four tests covering the tenancy boundary rather than raising overall coverage. `Next`, effort `S`. Confidence: `High`.

> **The test suite does not run from a clean checkout.** `npm test` fails without a running local PostgreSQL instance and three environment variables that are not documented in the repository. The current developer has them configured. A new engineer would spend their first day discovering this. Recommend documenting the setup and adding a `docker-compose` file for the test database. `Next`, effort `S`. Confidence: `High` — reproduced from a fresh clone.

> **A destructive migration in the pending set makes rollback impossible after deploy.** `migrations/0014_drop_legacy_status.sql` drops a column that the currently-deployed application still reads. Deploying it means the previous application version can no longer run, so rollback would require a restore. Recommend splitting into an expand-and-contract sequence: deploy the code that stops reading the column, then drop it in a later release. `Now` if this migration is imminent, effort `XS`. Confidence: `High`.

> **Manual deployment by a single person is currently acceptable.** The process is four documented steps, takes under ten minutes, and rollback is a platform-level revert that the founder has performed twice. At the current release frequency this is a reasonable tradeoff, and automating it would not be the best use of the next two weeks. Worth revisiting when a second engineer joins. `Informational`, recorded as an accepted tradeoff. Confidence: `High`.

## When to involve a specialist

- A capacity or performance commitment needs real load testing.
- A complex data migration needs a rehearsed cutover plan with verification and rollback.
- Compliance requires evidence of a defined change-control process.
- A test infrastructure rebuild is being considered at a scale beyond the review's scope.

## References

- [Test Sizes and the testing pyramid, Google Testing Blog](https://testing.googleblog.com/2010/12/test-sizes.html) — useful framing for what to test at which level.
- [Martin Fowler on the Test Pyramid](https://martinfowler.com/articles/practical-test-pyramid.html)
- [Expand and contract pattern](https://martinfowler.com/bliki/ParallelChange.html) — for reversible schema changes.
- [DORA metrics](https://dora.dev/guides/dora-metrics-four-keys/) — deployment frequency, lead time, change failure rate, restore time; a useful lens even at small scale.
