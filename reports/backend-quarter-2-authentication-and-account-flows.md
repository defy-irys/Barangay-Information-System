# Backend Quarter 2 - Authentication and Account Flows

## Objective

Complete the identity and session flows needed by the backend.

## Planned deliverables

- Verify Auth.js JWT session setup and route authorization.
- Decide credential sign-in scope and account lifecycle.
- Document account deactivation, role assignment, scope assignment, and session revocation behavior.
- Complete the persistent account/identity repository or keep credentials disabled with an explicit operational policy.
- Complete organization OIDC configuration and claim mapping.
- Define MFA and account recovery ownership.
- Define one-hour session refresh/revalidation behavior.

## Completion criteria

- Supported sign-in methods are explicit.
- Valid, invalid, deactivated, missing-claim, role-change, and scope-change cases are tested.
- Session changes cannot retain stale privileges.
- Authentication configuration is documented and fail-closed.
