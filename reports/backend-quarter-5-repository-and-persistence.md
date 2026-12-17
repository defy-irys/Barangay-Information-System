# Backend Quarter 5 - Repository and Persistence Integration

## Implementation status

Quarter 5 repository/persistence work is **provider-neutral and contract-ready; database implementation is not complete**.

Repository scan findings:

- `ResidentRepository` defines list, find-by-ID, create, and update operations.
- `getResidentRepository()` fails closed with `503 SERVICE_UNAVAILABLE`; no mock or process-local fallback is used.
- The migrations provide provider-neutral baseline tables for administrators, audit events, residents, scopes, user scopes, and resident scope assignments.
- Resident PII fields are represented as ciphertext columns.
- Resident scope assignments are represented by `resident_scope_assignments`.
- Administrator and scope assignments are represented in `admin_user_scopes`.

The database vendor, DaaS, driver, migration runner, and persistent adapter remain intentionally outside this repository-only quarter.

## Provider-neutral persistence contract

The future adapter should preserve these boundaries:

| Operation | Required repository behavior |
|---|---|
| `list` | Apply allowed scopes and archived-record policy in the database query, bound pagination, and deterministic ordering |
| `findById` | Apply allowed scopes in the lookup; return `null` for missing and out-of-scope records |
| `create` | Verify assigned scope, persist the resident and audit event atomically, and prevent partial success |
| `update` | Apply allowed scopes in the lookup/update, persist changes and audit event atomically, and preserve resident scope |

Repository implementations must not treat caller-supplied authorization as the sole source of truth. Scope membership and active assignments should be verified in persistent-state checks appropriate to the selected provider.

## Transaction and consistency requirements

- Create: resident row, scope assignment, and audit event must share an atomic unit of work.
- Update: resident changes and audit event must share an atomic unit of work.
- Scope assignment: assignment and audit events should be transactional.
- Concurrency: unique resident number and ID conflicts require documented mapping to API conflicts.
- Updates: stale-write/conflict behavior must be defined before adapter implementation.
- Failures: provider/transaction failures must not be converted to successful API responses.
- Reads: PII decryption must occur only after authorization and scope filtering are satisfied.

## Migration status

The repository includes:

- `0001_admin_accounts.sql`: administrator accounts and security audit events.
- `0002_residents.sql`: resident PII ciphertext fields and timestamps.
- `0003_hybrid_access_scopes.sql`: barangay scopes, administrator scope assignments, and resident scope assignments.

These migrations are a portable baseline, not proof that the selected provider schema is deployed or migrated. Provider-specific syntax and constraints must be reviewed before applying them.

## Objective

Complete the persistence/repository layer independently of provider/vendor selection.

## Planned deliverables

- Define repository interfaces and provider-neutral data contracts.
- Implement scope-constrained queries and out-of-scope handling.
- Define transaction boundaries and atomic create/update/audit operations.
- Define PII write/read behavior and field classification.
- Define migration, seed, backup, restore, and archived-record policies.
- Define consistency, uniqueness, and concurrency behavior.
- Define retry and timeout behavior for the selected provider.

## Completion criteria

- Repositories do not perform authorization checks based only on caller input.
- Transaction and audit behavior is documented and tested.
- Repository failures use documented API error behavior.
- Migration and rollback procedures are reproducible.
