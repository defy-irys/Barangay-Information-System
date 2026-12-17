# Backend Quarter 9 - Testing and CI

## Implementation status

Quarter 9 includes an initial GitHub Actions quality gate in `.github/workflows/ci.yml`.

The workflow:

- checks out the repository,
- uses Node.js 20 with npm caching,
- runs `npm ci`,
- runs `npm test`,
- runs `npm run build`.

CI uses Node.js 22.19.0 because the locked `undici@8` dependency requires Node.js `>=22.19.0`. Node 20 is incompatible with that locked dependency and may fail while loading sanitation tests.

Repository-wide ESLint is not added as a required CI gate yet because the existing lint baseline has unresolved errors. This should remain explicit rather than being hidden behind an apparently passing CI configuration.

Current automated tests cover authorization, resident validation, ordinance sanitization, security helpers, and deployment environment checks.

Still required:

- route integration tests,
- provider/database integration tests,
- end-to-end authentication and resident workflows,
- API contract-versus-route checks,
- a stable lint/type-check gate after baseline lint remediation,
- test environment and data cleanup procedures.

## Objective

Establish backend quality gates and an effective regression suite.

## Planned deliverables

- Add unit tests for models, helpers, authorization policy, and repositories.
- Add route integration tests for success and failure paths.
- Add provider/database integration tests.
- Add end-to-end authentication and resident workflow tests.
- Add contract checks for API documentation versus implementation.
- Define lint, type-check, build, test, audit, and migration CI stages.
- Define test environments and test-data cleanup.

## Completion criteria

- Focused tests pass consistently.
- Production build, lint gate, and type-check behavior are documented.
- CI coverage includes route and repository boundaries.
- CI is reproducible and not dependent on developer-only state.
