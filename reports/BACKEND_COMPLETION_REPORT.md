# Backend Completion and Sanitation Report

Date: 2026-12-17

## Scope

This report covers backend completion, API/data-flow work, input/output sanitation, and operational readiness. The database implementation itself is excluded; database-provider selection and integration are treated as separate blockers. Security-specific findings and remediation are maintained in `SECURITY_STRENGTHENING_REPORT.md`.

## Executive assessment

The backend is **partially implemented, not complete or production-ready**. The repository has a Next.js 16 App Router foundation, Auth.js configuration, RBAC/HBAC groundwork, Zod request validation, API error helpers, PII encryption, and focused tests. It is not yet an end-to-end backend:

- Resident create/list/read/update routes exist, but the resident repository throws `503 SERVICE_UNAVAILABLE` for every operation.
- Authentication is fail-closed and mostly not configured in the local environment.
- Many application modules continue to use frontend/mock state and are not wired to persistent API paths.
- The production build succeeds, and focused backend tests pass, but lint fails and there are substantial code-quality/stability findings.

## Verification performed

| Check | Result |
|---|---|
| Backend-focused tests (`npm test`) | 11 passed, 0 failed |
| Production build (`npm run build`) | Passed |
| Production server smoke test | Server started; health and auth-capabilities routes returned `200` |
| ESLint (`npm run lint`) | Failed: 43 errors and 121 warnings reported |
| Production dependency audit | 1 moderate finding (`semver`/ReDoS through `sharp`) |
| Full dependency audit | 3 findings reported (1 low, 1 moderate, 1 critical) |

The lint summary is repository-wide and includes substantial frontend issues, not only backend code. Backend stability should still be blocked until lint and React runtime issues in files behind application routes are resolved or explicitly scoped and accepted.

## Current backend surface

Implemented or scaffolded:

- Auth.js JWT session/authentication flow and organization OIDC provider configuration.
- Health and auth-capabilities routes.
- Resident route contracts for list, create, read, and update.
- Server-side role permissions and resource/scope authorization helpers.
- Zod schemas for resident create, update, list, and ID validation.
- API success/error response helpers.
- AES-256-GCM PII encryption helpers.
- HTML sanitization for issuance content.
- Audit/security and authorization-focused tests.

Not yet implemented or not operational:

- Persistent resident repository adapter.
- Persistent account/identity repository and credential sign-in flow.
- OTP delivery integration and verified end-to-end OIDC MFA.
- Persistent audit-event write path in a connected repository.
- Complete API coverage for all application modules.
- End-to-end API integration tests with a real test database/provider.
- Operational observability, metrics, alerting, and structured audit telemetry.

## Required backend work

### Priority 0 - Blockers

1. **Implement and deploy the persistent repository adapter**
   - Replace the hard `503` in `lib/residents/repository.ts`.
   - Enforce scope filters inside database queries.
   - Ensure out-of-scope lookups are indistinguishable from not found.
   - Encrypt PII before write and decrypt only after authorization/scope filtering.
   - Implement list/search pagination and deterministic ordering.
   - Add create/update transaction handling.
   - Persist create/update audit events atomically with business changes.

2. **Complete authentication persistence**
   - Connect the credentials account repository or formally keep credentials disabled.
   - Decide whether credentials sign-in is in scope; if so, implement verified MFA and account lifecycle controls.
   - Add active account/status/scope assignment checks rather than relying only on JWT claims.
   - Define session revocation behavior for scope/role/account changes.

3. **Complete OIDC/MFA deployment configuration**
   - Configure a trusted issuer and verified claim names.
   - Confirm the identity provider enforces and attests accepted MFA methods.
   - Test missing, malformed, wrong-method, and stale AMR claims.
   - Use environment validation to fail startup/configuration rather than silently degrading.

4. **Wire application modules to backend services**
   - Inventory which modules require backend/API persistence.
   - Replace mock/frontend-only state with API contracts and repositories.
   - Add loading, empty, retry, conflict, and authorization-denied states.
   - Define optimistic-update and race/conflict behavior.

### Priority 1 - API correctness

1. **Standardize API contracts**
   - Document all routes, auth requirements, permissions, request/response shapes, error codes, and status codes.
   - Add OpenAPI or an equivalent checked contract.
   - Keep internal exception details out of public responses.

2. **Improve request handling**
   - Add explicit limits for body size and JSON depth/complexity.
   - Reject unsupported content types and unexpected fields consistently.
   - Validate query parameters and path parameters at route boundaries.
   - Add idempotency keys where retries may create duplicate records.
   - Add request/correlation IDs for traceability.

3. **Complete resident authorization**
   - Check scope/resource authorization after repository reads and writes.
   - Enforce scope ownership on create and update in the database adapter.
   - Prevent scope changes in update contracts and repository code.
   - Verify archived/deactivated records are excluded or handled explicitly.

4. **Move repeated authorization policy into tested server helpers**
   - Keep route-level and repository-level scope enforcement aligned.
   - Add negative integration tests for cross-scope access.
   - Add tests for all roles and permissions, including restricted/unassigned VAWC access.

### Priority 2 - Reliability and operations

1. Add health/readiness separation:
   - Public liveness endpoint for process availability.
   - Authenticated or protected readiness/dependency checks for database, identity provider, and key availability.
2. Add structured logging with correlation IDs and redaction.
3. Define retry, timeout, and backoff behavior for external identity/database dependencies.
4. Add metrics for 4xx/5xx rates, authentication failures, authorization denials, repository latency, and queue/job failures.
5. Establish alert thresholds, log retention, backup/recovery, key rotation, and incident runbooks.
6. Add graceful shutdown and bounded concurrency where applicable.

## Sanitation and data-handling work

### Input sanitation

- Zod schemas provide type and length validation; preserve strict objects where appropriate.
- Normalize and trim fields consistently, but do not silently transform security-significant values.
- Validate UTF-8/Unicode normalization for names and identifiers where applicable.
- Reject control characters and unexpected line separators for fields that should be plain text.
- Apply domain-specific validation for phone numbers, addresses, dates, IDs, and email values.
- Add limits for array/object sizes and string lengths to prevent abuse.
- Centralize JSON parsing and response error handling.

### HTML/rich-text sanitation

`sanitizeIssuanceContent` has an allowlist and forbids active/embedded content, but it needs a production test matrix and integration checks:

- Verify sanitized output is correct for links, headings, lists, blockquotes, formatting, and safe entities.
- Test javascript/data/file URLs, protocol obfuscation, malformed HTML, SVG/MathML, iframe/object/embed, and event attributes.
- Ensure `target`, `rel`, and link behavior are handled intentionally; do not rely on browser defaults.
- Enforce server-side sanitation immediately before storage and before rendering.
- Do not rely only on a frontend call; an API must sanitize or reject unsafe rich text.
- Store and return a clearly defined rich-text format; document whether output is trusted HTML.
- Re-sanitize after migrations/imports or upgrade to a new sanitizer version.
- Run sanitizer tests with fixed malicious fixtures and fuzz cases.

### Output sanitation

- Encode content in the correct context (HTML, URL, JS, attributes); do not use a shared “escape all” helper as a substitute for context-specific encoding.
- Keep rich-text allowlisting separate from plain-text fields.
- Avoid reflecting untrusted values in errors or logs.
- Test JSON responses for unexpected data exposure.
- Ensure encrypted PII never appears in logs, caches, analytics, or ordinary list responses.

## Testing and acceptance gates

Before declaring backend complete:

1. Focused tests pass, plus integration tests against the selected data provider.
2. `npm run build` passes.
3. `npm run lint` has zero errors (warnings should be explicitly triaged).
4. Resident list/create/read/update work end-to-end with authorization.
5. Cross-scope, unauthenticated, malformed, and permission-denied tests pass.
6. PII encryption, audit writes, and key-failure behavior are tested with the real adapter.
7. Public health and protected readiness checks have defined behavior.
8. All API modules have documented contracts and tested error paths.
9. Sanitation fixtures pass for normal and malicious content.
10. Dependency findings are remediated or formally accepted and documented.
11. Production configuration is validated and secrets are supplied outside source control.
12. Staging deployment receives end-to-end OIDC/MFA, database, backup/recovery, and proxy/WAF tests.

## Recommended execution order

1. Resolve lint/build stability and dependency findings.
2. Select/adapt the database provider and implement the resident repository.
3. Complete PII/audit transaction behavior and integration tests.
4. Complete OIDC/MFA/account lifecycle and session revocation decisions.
5. Expand API contracts and module integrations.
6. Complete rich-text/input/output sanitation test suites.
7. Add observability, readiness, runbooks, and deployment validation.
8. Conduct an independent security review and production readiness review.
