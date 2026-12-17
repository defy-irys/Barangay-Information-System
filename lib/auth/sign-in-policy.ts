import { normalizeBarangayScopeIds } from "./access-attributes";
import { hasRequiredOidcMfa } from "./oidc-mfa";
import { isAdminRoleId } from "./rbac";

interface OidcSignInPolicyInput {
  provider: string | undefined;
  userId: string | undefined;
  role: unknown;
  barangayScopeIds: unknown;
  profile: unknown;
  mfaAmrClaim: string;
  allowedMfaMethods: readonly string[];
}

export function isOidcSignInAllowed({
  provider,
  userId,
  role,
  barangayScopeIds,
  profile,
  mfaAmrClaim,
  allowedMfaMethods,
}: OidcSignInPolicyInput): boolean {
  return Boolean(
    provider === "barangay-oidc" &&
      userId &&
      isAdminRoleId(role) &&
      normalizeBarangayScopeIds(barangayScopeIds) &&
      hasRequiredOidcMfa(
        profile,
        mfaAmrClaim,
        allowedMfaMethods,
      ),
  );
}
