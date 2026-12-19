# Security Review Summary

Review date: 2026-12-19

## Secret scanning

Gitleaks 8.30.1 scanned 59 commits and approximately 3.25 MB of Git history. The scan exited successfully and found no leaks.

Command:

```text
gitleaks git . --report-format json --report-path C:\Projects\BIMS\gitleaks-report.json
```

No Gitleaks report was produced because no findings were detected.

## Findings

### 1. Conditional deployment risk: credential-less development administrator bypass

- **Severity:** CRITICAL
- **Confidence:** 8/10 for code-level exploitability when the precondition applies
- **Status:** Conditional; active external exploitation was not confirmed
- **Locations:**
  - `lib/auth/development-bypass.ts:6-10`
  - `auth.ts:95-114`
  - `auth.ts:148-154`
  - `auth.ts:213-218`
  - `app/login/page.tsx:371-379`

The development bypass is enabled whenever `NODE_ENV` is not `production` and `AUTH_DEV_BYPASS` is not `false`. It can create a fixed `system-administrator` session without credentials and is granted unrestricted authorization behavior. The login page exposes the bypass when enabled.

If a staging, preview, development, or misclassified deployment is internet-accessible and the bypass is not disabled, any visitor able to reach the login flow may obtain administrative access. Runtime/deployment evidence was not available to confirm that the repository is currently deployed with `NODE_ENV != production`, so active external exposure is not confirmed.

Recommended remediation:

- Disable or compile out the bypass for deployable builds.
- Require an explicit opt-in limited to loopback/local development.
- Fail closed for non-local deployments that enable the bypass.
- Enforce `AUTH_DEV_BYPASS=false` in deployment/startup configuration.
- Treat this mechanism strictly as non-production authentication and authorization.

## Repository-wide result

No additional confirmed exploitable Critical or High repository-wide vulnerabilities were identified in the reviewed authentication, proxy/middleware, API, backend authorization, resident persistence stub, deployment/configuration, PII-key handling, or secret-handling areas.

Resident storage currently returns 503 and is not an implemented persistence path, so this review found no repository evidence of a resident-data breach through the resident persistence implementation. No hardcoded real secrets were identified in source/configuration files, consistent with the Gitleaks history scan.

## Remediation status

- Development bypass is now opt-in only for `NODE_ENV=development` and `AUTH_DEV_BYPASS=true`.
- The hardcoded development `AUTH_SECRET` fallback was removed.
- Public auth capabilities no longer expose secret/host configuration details.
- Resident API middleware paths are mapped to RBAC and unknown authenticated API paths fail closed.
- JSON mutation parsing now enforces a 1 MB limit.
- PII envelopes use record/field-bound v2 authenticated context; legacy v1 decryption remains available for migration compatibility.
- Test discovery now includes all `tests/**/*.test.ts` files.
- Focused tests pass (20/20) and the Next.js production build passes.
