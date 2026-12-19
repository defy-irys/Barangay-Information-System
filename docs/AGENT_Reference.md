# AGENT Reference

## Repository and purpose

- Repository: `defy-irys/Barangay-Information-System`
- Application: Barangay Information System (BIS v2.5) for Barangay Sta. Lucia, Quezon City.
- Framework: Next.js 16 App Router, React 19, TypeScript.
- Package manager: npm with `package-lock.json`.
- Primary local path: `C:\Users\thaddeus\Documents\Barangay-Information-System`. (Obfuscate)

Do not infer a database/vendor integration that is not present. Do not claim resident persistence or database-backed sign-in is operational unless the repository and environment provide evidence.

## Verified current setup

- `npm test` discovers focused TypeScript test files under `tests/` through `tsx --test`.
- `npm run build` performs a Next.js production build.
- Quarter 9 CI is in `.github/workflows/ci.yml` and runs install, focused tests, and production build; lint is not yet a required gate.
- `npm run lint` exists, but repository-wide lint was previously failing; do not report it as passing unless rerun successfully.
- Resident API routes exist under `app/api/v1/residents`.
- Public health and auth-capabilities routes exist.
- There is a readiness route intended to fail closed until `DATABASE_URL` is configured.
- Provider-neutral SQL migrations exist in `db/migrations/`.
- No database driver or persistent resident/account adapter is connected.
- Resident repository calls intentionally return `503 SERVICE_UNAVAILABLE`.
- Credentials sign-in remains disabled until an account repository is connected.
- OIDC sign-in requires deployment configuration and accepted MFA claims.

## Authentication and development bypass

- Normal authentication is Auth.js/NextAuth.
- OIDC uses provider checks and MFA-aware sign-in policy.
- JWT session strategy has a one-hour maximum age.
- Persistent credentials are not enabled.
- A development bypass provider is available only when `NODE_ENV=development` and `AUTH_DEV_BYPASS=true`.
- Quarter 8 deployment procedures are in `docs/DEPLOYMENT.md`; Netlify config is in `netlify.toml`.
- `/api/v1/readiness` is public and performs repository-known environment checks; it is not proof of database/OIDC/provider integration.
- Do not report hosted Netlify, database, MFA, or Cloudflare configuration as active unless separately verified.
- The login page exposes a small cube at the bottom-right for the development bypass.
- The bypass identity is `development-bypass`, uses `system-administrator` for session compatibility, and is granted repository-level all-access behavior only for explicitly enabled local development requests.
- The bypass must never be treated as production authentication or authorization.
- Production builds and deployments must have `NODE_ENV=production`; additionally set `AUTH_DEV_BYPASS=false` for defense in depth.

## Authorization model

- Approved persisted roles are defined in `lib/auth/rbac.ts`.
- RBAC permissions are combined with scope/resource checks in backend authorization helpers.
- Authenticated API principals require role, user ID, and normalized barangay scopes.
- Development bypass principals receive all-access behavior outside production.
- Restricted VAWC roles/mappings require separate designation and must not be inferred.

## API conventions

- Success/error JSON helpers are in `lib/backend/api-error.ts`.
- API success/error payloads use `Cache-Control: no-store`.
- JSON mutation parsing is in `lib/backend/request-validation.ts`.
- JSON mutation routes require `Content-Type: application/json`.
- A reviewed route contract is in `docs/openapi.yaml`.
- Resident storage errors are fail-closed and should not use mock/process-local fallback.

## Persistence status

- `DATABASE_URL` is a placeholder in environment setup.
- Migrations:
  - `db/migrations/0001_admin_accounts.sql`
  - `db/migrations/0002_residents.sql`
  - `db/migrations/0003_hybrid_access_scopes.sql`
- Migrations are provider-neutral baselines and are not evidence of deployment.
- Resident PII ciphertext fields and scope-assignment tables are defined.
- PII encryption helper: `lib/backend/pii-encryption.ts`.

## Error pages

- Custom `app/not-found.tsx` and `app/global-not-found.tsx` cover 404 UI.
- Custom `app/error.tsx` and `app/global-error.tsx` cover unexpected runtime errors.
- Authentication proxy behavior may redirect unauthenticated unmatched paths before 404 UI is reached.

## Reports

- Backend and security reports are under `docs/`.
- Backend completion is split into quarters 1–10.
- Security and sanitation work should not be assumed complete merely because reports mention it.

## Working practices

- Read this file and relevant source files before changing auth, API, or persistence code.
- Verify assumptions with tests/build/runtime evidence.
- Do not fabricate database, OIDC, MFA, WAF, deployment, or secret configuration state.
- Keep changes scoped to the requested quarter.
- Run the smallest relevant tests, then build.
- Commit and push only after user asks or the task explicitly includes publication.
- Preserve a fail-closed posture for unavailable persistent storage.
- Update this file when setup or major repository context changes.
