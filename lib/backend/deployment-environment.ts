export interface DeploymentEnvironment {
  NODE_ENV: string | undefined;
  DATABASE_URL: string | undefined;
  AUTH_SECRET: string | undefined;
  AUTH_DEV_BYPASS: string | undefined;
  AUTH_TRUST_HOST: string | undefined;
  AUTH_OIDC_ISSUER: string | undefined;
  AUTH_OIDC_CLIENT_ID: string | undefined;
  AUTH_OIDC_CLIENT_SECRET: string | undefined;
  AUTH_OIDC_MFA_AMR_VALUES: string | undefined;
  BIMS_PII_ENCRYPTION_KEY: string | undefined;
}

export interface DeploymentEnvironmentCheck {
  production: boolean;
  ready: boolean;
  issues: string[];
}

export function checkDeploymentEnvironment(
  environment: DeploymentEnvironment,
): DeploymentEnvironmentCheck {
  const production = environment.NODE_ENV === "production";
  const issues: string[] = [];

  if (!environment.DATABASE_URL) {
    issues.push("DATABASE_URL is not configured.");
  }
  if (!environment.AUTH_SECRET) {
    issues.push("AUTH_SECRET is not configured.");
  }
  const isDevelopment = environment.NODE_ENV === "development";
  if (environment.AUTH_DEV_BYPASS === "true" && !isDevelopment) {
    issues.push("AUTH_DEV_BYPASS=true is only permitted when NODE_ENV=development.");
  }
  if (production && environment.AUTH_DEV_BYPASS !== "false") {
    issues.push("Production requires AUTH_DEV_BYPASS=false.");
  }

  const oidcValues = [
    environment.AUTH_OIDC_ISSUER,
    environment.AUTH_OIDC_CLIENT_ID,
    environment.AUTH_OIDC_CLIENT_SECRET,
  ];
  const configuredOidcValues = oidcValues.filter(Boolean).length;
  if (configuredOidcValues > 0 && configuredOidcValues < oidcValues.length) {
    issues.push("OIDC configuration is partial.");
  }

  if (
    oidcValues.every(Boolean) &&
    !environment.AUTH_OIDC_MFA_AMR_VALUES
  ) {
    issues.push("OIDC MFA AMR values are not configured.");
  }

  if (production && !environment.BIMS_PII_ENCRYPTION_KEY) {
    issues.push("BIMS_PII_ENCRYPTION_KEY is not configured.");
  }

  if (
    production &&
    environment.AUTH_TRUST_HOST !== "true" &&
    environment.AUTH_TRUST_HOST !== "false"
  ) {
    issues.push("AUTH_TRUST_HOST must be explicitly set.");
  }

  return {
    production,
    ready: issues.length === 0,
    issues,
  };
}

export function currentDeploymentEnvironment(): DeploymentEnvironment {
  return {
    NODE_ENV: process.env.NODE_ENV,
    DATABASE_URL: process.env.DATABASE_URL,
    AUTH_SECRET: process.env.AUTH_SECRET,
    AUTH_DEV_BYPASS: process.env.AUTH_DEV_BYPASS,
    AUTH_TRUST_HOST: process.env.AUTH_TRUST_HOST,
    AUTH_OIDC_ISSUER: process.env.AUTH_OIDC_ISSUER,
    AUTH_OIDC_CLIENT_ID: process.env.AUTH_OIDC_CLIENT_ID,
    AUTH_OIDC_CLIENT_SECRET: process.env.AUTH_OIDC_CLIENT_SECRET,
    AUTH_OIDC_MFA_AMR_VALUES: process.env.AUTH_OIDC_MFA_AMR_VALUES,
    BIMS_PII_ENCRYPTION_KEY: process.env.BIMS_PII_ENCRYPTION_KEY,
  };
}
