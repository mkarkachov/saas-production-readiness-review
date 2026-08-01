# Authentication and authorization

> **Scope note.** This is baseline engineering review material. It is **not** a penetration test, a security audit, or a compliance certification. Findings describe patterns observed in code and configuration; they do not prove exploitability. See [scope and limitations](../scope-and-limitations.md).

## Why this matters at early stage

Authentication is usually fine, because founders buy it. Authorization is usually the problem, because it is written by hand, in every endpoint, forever.

For a B2B SaaS product this is the highest-stakes area in the review. A cross-tenant data exposure is not a bug that gets fixed and forgotten — it is a disclosure conversation with customers, and for an early company it can be terminal. It is also the area where a review can deliver the most value cheaply, because the flaws are usually visible in code and the fixes are usually small.

The single most productive question: **where does the code get the identifier of the organisation whose data is being returned?** A request-supplied identifier is a warning signal when it is not bound to the authenticated context or checked by a central authorization control.

## Context questions

- How do users sign in? Passwords, social login, magic links, SSO?
- Is authentication self-built or provided by a service?
- What roles or permission levels exist, and where are they defined?
- Does the product serve multiple customer organisations from one system?
- What stops one organisation from seeing another's data?
- Can users invite others? Who can change permissions?
- Are there admin or internal tools? Who can reach them, and how?
- Is there an API, webhooks, or a mobile client with separate credentials?
- Have you had any incident, or any report from a user seeing data that was not theirs?

## Evidence to request

- Read-only repository access.
- Auth provider configuration with secrets redacted (settings, token lifetimes, callback URLs).
- Middleware and route definitions.
- Database schema for users, organisations, memberships, roles.
- API route inventory, or a generated route list.
- Session and cookie configuration.
- A description of internal or admin tooling.

Never request production credentials, session tokens, or a test account with real customer data attached.

## Practical checks

### Authorization (start here)

**Enumerate every route and ask two questions of each: is it authenticated, and is it scoped?** These are different questions, and the second is the one that gets missed. Look particularly at:

- routes added recently, or in bulk;
- routes that take an identifier as a parameter;
- exports, reports, downloads, and anything producing a file;
- webhook receivers;
- anything under `/admin`, `/internal`, or `/debug`.

**Check for the request-parameter tenancy bug.** Any handler that reads an organisation, account, or workspace identifier from the URL, query string, or body — and does not compare it against the authenticated session — is a probable cross-tenant issue. This is the single most common serious flaw in fast-built B2B SaaS.

**Check object-level authorization on identifiers.** Given a record ID, does the code verify the caller may access *that* record, or only that the caller is logged in? Sequential integer IDs make the problem trivially discoverable; UUIDs reduce discoverability but do not fix authorization.

**Check whether enforcement is structural or per-handler.** Per-handler enforcement works exactly as long as every developer remembers. Structural enforcement — middleware that requires an explicit scope, a query helper that cannot be called without a tenant, row-level security in the database — survives new developers and generated code. This distinction is often the most valuable recommendation in the whole review.

**Check the write paths, not just reads.** Can a user update or delete a record belonging to another organisation? Update endpoints are reviewed less often than read endpoints and fail in more damaging ways.

**Check role escalation.** Can a member set themselves to admin? Is the role read from the request body anywhere in a user-update handler? Mass assignment on a user record is a recurring pattern.

### Authentication

- **Password handling.** If self-built: is a modern adaptive hash in use (bcrypt, scrypt, Argon2) with sane parameters? Anything fast — MD5, SHA-1, unsalted SHA-256 — is a finding regardless of stage.
- **Session and token handling.** Cookie flags (`HttpOnly`, `Secure`, `SameSite`), token lifetime, whether sessions can be revoked, where tokens are stored client-side. Tokens in `localStorage` are a common and defensible choice with a known tradeoff; note it rather than treating it as automatically wrong.
- **Registration and reset flows.** Is email verified before access is granted? Are reset tokens single-use, short-lived, and unguessable? Password reset is where self-built auth most often has a real flaw.
- **Rate limiting.** Is there any on login, reset, and invite endpoints? Absence is a finding whose priority depends on whether the product is publicly reachable.
- **Multi-factor.** Availability, and whether admin accounts use it. At early stage, MFA on the founder's cloud and repository accounts usually matters more than MFA in the product.

## Common warning signals

- Organisation, workspace, or account identifier read from request input and used in a query.
- `findById` without an ownership or tenancy predicate.
- Authorization checks present in the frontend only.
- A middleware that authenticates but does not authorize, applied globally, giving a false sense of coverage.
- Role or permission fields writable through a general user-update endpoint.
- Admin routes protected by an unguessable path rather than a check.
- Hand-rolled JWT verification, especially any path that decodes without verifying the signature, or accepts the `alg` from the token header.
- Long-lived sessions with no revocation mechanism.
- API keys stored in plaintext in the database.
- Shared logins used by a customer's team, indicating the product lacks needed multi-user support.
- Debug or seed endpoints reachable in production.

## Stage-appropriate tradeoffs

| Choice | Reasonable early | Becomes a problem when |
| --- | --- | --- |
| Managed auth provider | Yes, strongly preferred | Rarely — this is usually the right call at every stage |
| Two roles (admin, member) instead of fine-grained permissions | Yes | Customers ask for restricted-access seats |
| No MFA in the product | Yes, if the data is not sensitive | An enterprise customer asks, or the product holds sensitive data |
| Tokens in `localStorage` | Tolerable, tradeoff understood | A specific XSS exposure exists, or the risk profile rises |
| No audit log of user actions | Yes | Customers ask who changed something, or an incident needs reconstruction |
| Single shared admin account for the team | No, even early | Immediately — individual accounts cost nothing and this removes all accountability |
| Basic rate limiting only at the platform edge | Yes | Credential stuffing appears in logs, or auth endpoints are hit hard |

## Example findings

> **The export endpoint takes the organisation identifier from the query string without checking it against the session.** `src/api/export.ts:41–58` reads `req.query.orgId` and passes it to the report query. The authenticated user's organisation is available on `req.session.orgId` but is not compared. Based on code review, an authenticated user of one organisation appears able to request another organisation's export. I did not test this at runtime, and confirming exploitability would require a penetration test. Given the product's B2B positioning, recommend treating this as a launch blocker and adding a comparison before any further customer onboarding. Confidence: `High` (code), exploitability unverified.

> **Authorization is enforced per handler rather than structurally.** Each of the 23 data-access handlers applies its own organisation filter. Twenty-one do so correctly. This pattern works while one developer holds the convention in their head; it does not survive a second developer or generated code. Recommend a scoped query helper that requires an organisation argument, so that omission becomes a compile-time or startup error rather than a silent data leak. `Next`, effort `M`. Confidence: `High`.

> **Authentication is delegated to a managed provider and configured conventionally.** Session cookies are `HttpOnly`, `Secure`, and `SameSite=Lax`; token lifetime is 24 hours with refresh; email verification is required before first access. No changes recommended. Recorded as `Informational` so the founder knows this area is not a concern. Confidence: `High`.

> **Insufficient evidence on internal admin tooling.** The founder described a small internal dashboard used to assist customers, hosted separately. It was not in the repository provided and was not accessible. Because such tools frequently hold broad data access with lighter authentication, this is a material gap in coverage rather than a finding. Recommend a follow-up review of that component specifically. Status: `Insufficient evidence`. Confidence: `Low`.

## When to involve a specialist

- Exploitability of an apparent authorization flaw needs to be proven or disproven — that is a penetration test.
- A customer requires a security assessment, questionnaire response, or attestation.
- SSO / SAML / OIDC enterprise integration is being built and correctness matters commercially.
- Custom cryptography exists anywhere. Custom cryptography is itself a finding.
- A suspected breach or unexplained access pattern — incident response, immediately, before any readiness review continues.
- Regulated data (health, payments, biometric) where authorization requirements are set by regulation.

## References

- [OWASP Top 10](https://owasp.org/www-project-top-ten/) — A01 Broken Access Control is the relevant category for most findings here.
- [OWASP Application Security Verification Standard](https://owasp.org/www-project-application-security-verification-standard/) — chapters 1–4 map closely to this area; a review of this kind stays around Level 1 breadth without Level 1 verification depth.
- [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
- [OWASP Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)
- [OWASP Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)
