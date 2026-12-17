# Backend Quarter 2 - Authentication and Account Flows

## Implementation status

The repository-level OIDC sign-in policy is now centralized in `lib/auth/sign-in-policy.ts` and used by `auth.ts`. Credential sign-in remains disabled until a persistent account repository and MFA lifecycle are connected.

The following external/deployment items remain blockers and cannot be completed from repository code alone:

- a persistent administrator account repository,
- deployment-specific OIDC values and provider MFA enforcement,
- verified end-to-end identity-provider MFA,
- account/scope/role revocation behavior backed by persistent account state.

Repository verification includes positive and negative OIDC policy cases, including wrong providers and missing allowed MFA methods.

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
