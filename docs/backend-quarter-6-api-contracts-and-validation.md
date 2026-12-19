# Backend Quarter 6 - API Contracts and Validation

## Implementation status

Quarter 6 has an API contract inventory and JSON request-media validation.

Implemented route surface:

| Route | Methods | Access |
|---|---|---|
| `/api/v1/health` | GET | Public liveness |
| `/api/v1/auth/capabilities` | GET | Public configuration status |
| `/api/v1/residents` | GET, POST | Authenticated permissions and scopes |
| `/api/v1/residents/{id}` | GET, PATCH | Authenticated permissions and scopes |
| `/api/auth/*` | Auth.js methods | Auth.js/public authentication flow |

The reviewed contract is maintained in [openapi.yaml](openapi.yaml). It covers the public and resident routes; Auth.js routes are delegated and should be maintained through Auth.js/provider configuration rather than duplicated as an application contract.

JSON mutation parsing now requires `Content-Type: application/json` and returns `415 UNSUPPORTED_MEDIA_TYPE` when omitted or incorrect. Malformed JSON remains `400 INVALID_JSON`, and Zod failures remain `422 VALIDATION_FAILED`.

## Objective

Make backend API behavior consistent, documented, bounded, and testable.

## Planned deliverables

- Inventory route methods, paths, permissions, parameters, and response shapes.
- Publish OpenAPI or an equivalent reviewed contract.
- Standardize validation for JSON bodies, query parameters, and path parameters.
- Standardize API error codes and status mapping.
- Add request/correlation identifier behavior.
- Define unsupported media type, oversized payload, malformed JSON, conflict, and unavailable-service behavior.
- Define idempotency requirements for operations that may be retried.

## Completion criteria

- Public and protected contracts are documented.
- Generated or checked contracts match implemented routes.
- Validation and error behavior are consistent.
- Internal exception details do not leak through public responses.
