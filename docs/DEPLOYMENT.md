# Deployment and Environment Guide

## Scope

This guide describes repository configuration and deployment procedures known to be implemented. It does not claim that a database provider, migrations, OIDC deployment, MFA provider, or production Netlify/Cloudflare configuration is operational unless verified separately.

## Environment classes

### Local development

Use `.env.local` for machine-local values. Never commit it.

The repository may use a development-only Auth.js fallback secret and development bypass. Set:

```text
AUTH_DEV_BYPASS=true
```

The bypass is not available in `NODE_ENV=production`. Set `AUTH_DEV_BYPASS=false` for staging and production.

### Preview

Use preview environment variables from the hosting platform. Database/Persistence, authentication, and PII key values should be environment-specific and should not point to production secrets or data unless explicitly approved.

Set:

```text
AUTH_DEV_BYPASS=false
```

### Production

Production configuration must be supplied by the hosting secret manager:

- `DATABASE_URL`
- `AUTH_SECRET`
- `AUTH_DEV_BYPASS=false`
- `AUTH_TRUST_HOST=true` or `false`, explicitly documented
- `BIMS_PII_ENCRYPTION_KEY`

Optional OIDC configuration is a complete set:

- `AUTH_OIDC_ISSUER`
- `AUTH_OIDC_CLIENT_ID`
- `AUTH_OIDC_CLIENT_SECRET`
- `AUTH_OIDC_MFA_AMR_VALUES`

If OIDC is enabled, role/scope/MFA claim names must also be reviewed and the provider must enforce and attest MFA.

Do not set `AUTH_TRUST_HOST=true` unless the production proxy overwrites and validates `Host`.

## Netlify

Current `netlify.toml`:

- build command: `npm run build`
- publish directory: `.next`
- plugin: `@netlify/plugin-nextjs`

Configure environment variables in Netlify, not in source control. Confirm Next.js runtime support and plugin behavior for the selected account/site.

Before release:

1. Review Netlify environment scopes.
2. Configure production secrets.
3. Confirm build and runtime Node/npm requirements.
4. Confirm route functions and proxy behavior.
5. Run public and authenticated smoke tests.
6. Confirm direct-origin/DNS/proxy restrictions if Cloudflare is used.

## Readiness

`GET /api/v1/readiness` is public and checks repository-known environment requirements. It returns `503` when the environment check is not ready and `200` only when the check passes.

Readiness does not currently prove that:

- the database driver/adapters are implemented,
- migrations are applied,
- OIDC/MFA works end-to-end,
- PII keys can decrypt all data,
- external deployment infrastructure is configured.

## Migration and rollback

Database provider and migrations are not selected or executed from this repository. When a provider is selected:

- adapt provider-neutral migrations,
- apply migrations in numeric order,
- record applied migration/checksum/version,
- test migration rollback/forward recovery,
- back up before destructive changes,
- run provider integration tests.

Application rollback should prefer redeploying the prior known-good build and restoring compatible database/migration state. Do not assume a database migration is reversible.

## Smoke tests

Minimum deployment smoke tests:

- `/api/v1/health` returns `200`.
- `/api/v1/readiness` reflects the intended environment.
- `/api/v1/auth/capabilities` reports actual configuration.
- Login route renders.
- Normal authentication works if configured.
- Development bypass is absent in production.
- Protected routes reject unauthenticated and unauthorized requests.
- Security headers and HSTS are correct for production.
- Resident APIs fail closed until persistence is connected.

## Secret handling

- Never commit `.env.local`, `.env.production`, secrets, or generated keys.
- Use unique secrets per environment.
- Store secrets in the host secret manager.
- Rotate and back up PII keys according to a tested recovery procedure.
