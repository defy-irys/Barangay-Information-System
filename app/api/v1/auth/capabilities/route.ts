import { apiSuccessResponse } from "@/lib/backend/api-error";
import { getAuthCapabilities } from "@/lib/auth/provider-configuration";

export function GET(): Response {
  const capabilities = getAuthCapabilities();
  return apiSuccessResponse({
    oidcConfigured: capabilities.oidcConfigured,
    oidcPartiallyConfigured: capabilities.oidcPartiallyConfigured,
    oidcMfaConfigured: capabilities.oidcMfaConfigured,
    signInAvailable:
      capabilities.oidcConfigured &&
      capabilities.oidcMfaConfigured &&
      capabilities.secretConfigured &&
      capabilities.hostTrusted,
    credentialsEnabled: capabilities.credentialsEnabled,
    developmentBypassEnabled: capabilities.developmentBypassEnabled,
  });
}
