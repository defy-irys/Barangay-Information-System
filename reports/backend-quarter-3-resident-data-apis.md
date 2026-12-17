# Backend Quarter 3 - Resident Data APIs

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
