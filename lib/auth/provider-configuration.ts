import "server-only";

export interface AuthCapabilities {
  secretConfigured: boolean;
  hostTrusted: boolean;
  oidcConfigured: boolean;
  oidcPartiallyConfigured: boolean;
  oidcMfaConfigured: boolean;
  credentialsEnabled: false;
  developmentBypassEnabled: boolean;
}

export function getAllowedOidcMfaMethods(): string[] {
  const methods = (process.env.AUTH_OIDC_MFA_AMR_VALUES ?? "")
    .split(/[\s,]+/)
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);

  return methods.every((method) => method === "otp" || method === "sms")
    ? [...new Set(methods)]
    : [];
}

export function getAuthCapabilities(): AuthCapabilities {
  const oidcValues = [
    process.env.AUTH_OIDC_ISSUER,
    process.env.AUTH_OIDC_CLIENT_ID,
    process.env.AUTH_OIDC_CLIENT_SECRET,
  ];
  const configuredValues = oidcValues.filter(Boolean).length;

  return {
    secretConfigured: Boolean(process.env.AUTH_SECRET),
    hostTrusted:
      process.env.AUTH_TRUST_HOST === "true" ||
      process.env.NODE_ENV === "development",
    oidcConfigured: configuredValues === oidcValues.length,
    oidcPartiallyConfigured: configuredValues > 0 && configuredValues < oidcValues.length,
    oidcMfaConfigured: getAllowedOidcMfaMethods().length > 0,
    credentialsEnabled: false,
    developmentBypassEnabled:
      process.env.NODE_ENV === "development" &&
      process.env.AUTH_DEV_BYPASS === "true",
  };
}
