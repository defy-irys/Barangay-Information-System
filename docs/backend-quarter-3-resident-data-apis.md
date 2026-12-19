# Backend Quarter 3 - Resident Data APIs

## Repository implementation status

Quarter 3 is **contract-ready but not end-to-end operational**. Resident list/create/read/update routes and validation contracts exist, scope/permission checks are present, and unavailable storage fails closed with `503 SERVICE_UNAVAILABLE`. No mock or process-local fallback is used.

The quarter cannot meet its end-to-end completion criteria until a persistent database adapter is connected. The remaining provider/database work is intentionally outside this quarter's repository-only scope.

Repository-side additions currently include non-cacheable `503` responses with retry timing and focused resident validation/error tests.

## Objective

Make resident list/create/read/update workflows operational end-to-end.

## Planned deliverables

- Replace the unavailable resident repository implementation.
- Complete list/search/pagination behavior.
- Complete create/read/update route behavior.
- Apply scope and permission checks consistently across routes and repository operations.
- Make resident identifiers and generated resident numbers deterministic and documented.
- Define resident update, archive, deactivation, conflict, and not-found behavior.
- Add create/update audit-event integration.

## Completion criteria

- Resident routes work end-to-end with the selected persistence provider.
- Cross-scope, unauthenticated, and permission-denied cases are tested.
- Create/update behavior is transactional.
- List and item responses expose only authorized fields.
