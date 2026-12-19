# Security Strengthening Report

Date: 2026-12-17

## Scope

This is a separate security review of the backend/authentication, data handling, deployment, and repository controls. It is based on repository review and the validation performed 2026-12-17. It is not a substitute for a penetration test, cloud configuration review, or independent assessment.

## Executive assessment

The repository contains meaningful security foundations, including fail-closed authorization, scope attributes, MFA-aware OIDC sign-in checks, AES-256-GCM PII helpers, rich-text allowlisting, API `no-store` responses, and security headers. These controls are incomplete or unverified in deployment:

- Authentication and MFA configuration is absent locally.
- Resident persistence is unavailable.
- There is no confirmed credential account/MFA repository.
- Cloudflare configuration is not evidence that rules are applied to the correct production zone.
- CSP and additional hardening headers/controls are not present.
- Repository-wide lint failures include potential stability concerns.
- Dependency audit findings remain.

The system should not be treated as production-ready.

## Existing controls

### Authentication and session

- Auth.js JWT session strategy with a one-hour maximum age.
- OIDC provider is only enabled when OIDC, MFA, secret, and trusted-host capabilities are configured.
- OIDC sign-in checks role, normalized scope IDs, and allowed MFA AMR values.
- OIDC issuer validation rejects non-clean URLs and, in production, requires HTTPS.
- Credentials provider exists but is disabled when no account repository is connected.
- Proxy/authorized callback redirects unauthenticated web requests to login and API requests receive JSON `401`.
- Module read permission checks are applied by route path.

### Authorization

- RBAC/HBAC/HBAC-like resource checks combine role permissions, assigned scopes, and resource classification.
- Normalized scope UUID attributes are required for authenticated principals.
- Resident routes require permissions and scope/resource checks.
- Restricted VAWC access remains denied until designated roles/mappings are provisioned.

### Data protection

- PII encryption helper uses AES-256-GCM, random IVs, authentication tags, and associated authenticated context.
- PII encryption tests cover round-trip, randomized envelopes, tampering, missing keys, and malformed keys.
- Rich-text sanitization uses DOMPurify allowlists and forbids active/embedded tags.
- Resident and audit migrations are described in repository documentation, but provider integration and migration application remain.

### Transport and edge controls

- Security headers include `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, and `Cross-Origin-Opener-Policy`.
- HSTS is enabled in production mode.
- Cloudflare Terraform scaffolding defines managed/OWASP rules and an authentication rate limit.
- API responses use `no-store` for success/error data.

## Findings and required remediation

### Critical

#### 1. No functioning persistent backend

Resident routes cannot currently read or write records; the repository is a deliberate `503`.

Required:

- Implement the repository and all scope, PII, transaction, and audit requirements.
- Do not return success/fallback data while unavailable.
- Test that missing/unauthorized/out-of-scope records do not leak through timing or error differences.

#### 2. Authentication and MFA deployment are unverified

Local capabilities report secret, host trust, OIDC, and OIDC MFA as not configured.

Required:

- Configure and test OIDC in staging and production.
- Require HTTPS and verified issuer metadata.
- Verify the identity provider enforces MFA and signs accepted AMR values.
- Fail closed for missing/malformed/mismatched claims.
- Test account deactivation and role/scope revocation.

#### 3. Production secrets and key management are not established

No production Auth.js secret or PII key is confirmed, and key backup/rotation procedures are not operational.

Required:

- Store `AUTH_SECRET` and `BIMS_PII_ENCRYPTION_KEY` in a deployment secret manager.
- Use unique keys/secrets per environment.
- Back up PII keys in an access-controlled recovery process.
- Define and test rotation, including decrypt/re-encrypt procedures.
- Alert or fail closed if keys are missing or malformed.

#### 4. Cloud/edge security is not verified

Terraform presence is not evidence of applied or correct-zone rules.

Required:

- Confirm zone ID and DNS/proxy state.
- Import or control existing phase rulesets intentionally.
- Apply and verify managed/OWASP/rate-limit rules.
- Restrict Netlify origin access and prevent Cloudflare bypass.
- Confirm trusted proxy overwrites/validates `Host` before enabling `AUTH_TRUST_HOST=true`.
- Record expected and observed WAF/rate-limit behavior.

### High

#### 5. Missing Content Security Policy

The application does not appear to define a CSP.

Required:

- Inventory scripts, styles, frames, images, connections, fonts, and third-party origins.
- Deploy CSP gradually if necessary (report-only first), then enforce.
- Prefer nonces/hashes and restrict `unsafe-inline`/`unsafe-eval`.
- Use CSP, Trusted Types (where supported), and sanitization together.

#### 6. Rich-text handling needs end-to-end hardening

Allowlisting is present, but server integration and production fixture coverage are not confirmed.

Required:

- Confirm sanitation is performed at every persistence boundary and on import/migration.
- Test malformed HTML and active/embedded protocol cases.
- Define link `target/rel` behavior and restrict schemes.
- Re-sanitize after sanitizer or dependency upgrades.
- Prevent CSS/class or DOM mutation from becoming an XSS sink.

#### 7. API and repository depth validation is insufficient for abuse resistance

JSON parsing and Zod validation exist, but body-size/depth and repository abuse controls should be explicit.

Required:

- Configure body-size limits and framework/runtime limits.
- Validate/decode limits for multipart and rich-text payloads.
- Add pagination bounds, query complexity limits, and timeouts.
- Protect mutation routes with rate limits beyond authentication endpoints.
- Consider idempotency for create operations.

#### 8. Audit and observability controls are incomplete

The repository describes audit events, but no persistent audit/alerting path is operational.

Required:

- Log authentication, authorization, privilege/configuration changes, PII access, exports, and failed sensitive operations.
- Minimize audit payloads; never log passwords, tokens, recovery codes, or unnecessary PII.
- Add actor, action, target, scope, timestamp, correlation ID, outcome, and source context.
- Protect audit append access and retention.
- Alert on repeated failures, out-of-scope attempts, unusual exports, role changes, and key failures.

#### 9. Session/account lifecycle controls need explicit implementation

JWT claims can become stale when roles/scopes/accounts change unless revocation/refresh behavior is implemented.

Required:

- Define the authoritative account, role, scope, and deactivation source.
- Revalidate or revoke sessions on account/scope/role changes.
- Use short-lived sessions and refresh as appropriate.
- Invalidate sessions on password/credential reset or account compromise.
- Prevent scope changes from granting stale JWT privileges.

### Moderate

#### 10. Cookie/security policy details should be verified

Auth.js defaults and deployment configuration need review rather than assumed correctness.

Required:

- Verify secure, HttpOnly, SameSite, domain, and session cookie settings.
- Confirm CSRF protections and callback state/nonce/PKCE behavior.
- Test mixed-content and trusted-host behavior.
- Confirm logout invalidates/clears appropriate state.

#### 11. CORS and browser-origin policy

No explicit cross-origin API policy is apparent.

Required:

- Default-deny cross-origin unless required.
- Allowlist exact trusted origins if browser cross-origin access is necessary.
- Avoid wildcard origins with credentials.
- Verify preflight and error behavior.

#### 12. Dependency risk

- One production moderate finding was reported (`semver` through `sharp`).
- Full audit reported 1 low, 1 moderate, and 1 critical finding.

Required:

- Run `npm audit` and `npm audit fix` where safe; inspect transitive findings.
- Pin/lock and update compatible packages.
- Rebuild and run tests after fixes.
- Document any unremediable accepted risk and ownership.

#### 13. Repository and supply-chain controls

Required:

- Ensure secrets are absent from Git history and generated `.env` files.
- Rotate any secret previously committed or exposed.
- Enable branch protection, required reviews, status checks, signed/verified actions where appropriate.
- Pin third-party Actions and CI dependencies or formally assess them.
- Review Terraform provider and package lock integrity.

#### 14. Lint and code quality block stability

`npm run lint` failed with 43 errors and 121 warnings.

Required:

- Remediate React purity/effect errors and explicit `any` usage.
- Enforce lint as a CI gate.
- Review frontend route stability because application screens may affect backend/API deployment and runtime behavior.

## Security test program

Minimum tests:

1. OIDC role/scope/MFA claim positive and negative matrices.
2. Authenticated/unauthenticated/cross-role/cross-scope API matrix.
3. Tampered PII ciphertext and wrong/missing key behavior.
4. PII key and environment failure behavior.
5. Rich-text malicious fixture suite and Unicode/protocol cases.
6. JSON size/depth/error handling and oversized pagination.
7. Brute-force/rate-limit tests for auth and sensitive mutations.
8. Session revocation after role/scope/account changes.
9. Audit completeness and absence of secrets/PII.
10. Error/response information disclosure tests.
11. Dependency and container/deployment-image scanning.
12. CSRF, cookie, callback, and logout tests.
13. WAF and origin-bypass tests against staging.

## Deployment security checklist

Before production:

- [ ] Database adapter integrated and security-tested.
- [ ] Production secrets/key material in secret manager.
- [ ] OIDC issuer and MFA enforced and tested.
- [ ] Account/scope/role lifecycle and revocation tested.
- [ ] CSP deployed and tested.
- [ ] Security headers and HSTS verified.
- [ ] Cloudflare zone/rules/rate limits verified.
- [ ] Direct origin access blocked.
- [ ] Trusted proxy/Host handling verified.
- [ ] Audit and alerting operational.
- [ ] Backups and PII key recovery tested.
- [ ] Dependency findings resolved or accepted.
- [ ] Lint/CI gates passing.
- [ ] Independent security review and penetration test completed.
- [ ] Incident response and log review runbooks established.

## Priority roadmap

1. Establish production secrets/key management and OIDC/MFA.
2. Implement persistent repository with scope/PII/audit controls.
3. Complete session revocation/account lifecycle.
4. Deploy CSP and verify browser-origin controls.
5. Verify edge/WAF/origin configuration.
6. Add API abuse controls, audit, and observability.
7. Resolve dependency/lint/supply-chain findings.
8. Conduct penetration test and independent production readiness review.
