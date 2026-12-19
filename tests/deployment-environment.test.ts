import assert from "node:assert/strict";
import test from "node:test";
import { checkDeploymentEnvironment } from "../lib/backend/deployment-environment";

test("production deployment environment requires explicit safe configuration", () => {
  const check = checkDeploymentEnvironment({
    NODE_ENV: "production",
    DATABASE_URL: "postgres://example.invalid/bis",
    AUTH_SECRET: "configured",
    AUTH_DEV_BYPASS: "false",
    AUTH_TRUST_HOST: "false",
    AUTH_OIDC_ISSUER: undefined,
    AUTH_OIDC_CLIENT_ID: undefined,
    AUTH_OIDC_CLIENT_SECRET: undefined,
    AUTH_OIDC_MFA_AMR_VALUES: undefined,
    BIMS_PII_ENCRYPTION_KEY: "configured",
  });

  assert.equal(check.ready, true);
  assert.deepEqual(check.issues, []);
});

test("deployment environment reports partial OIDC and unsafe bypass configuration", () => {
  const check = checkDeploymentEnvironment({
    NODE_ENV: "production",
    DATABASE_URL: "postgres://example.invalid/bis",
    AUTH_SECRET: "configured",
    AUTH_DEV_BYPASS: "true",
    AUTH_TRUST_HOST: "false",
    AUTH_OIDC_ISSUER: "https://identity.example.invalid",
    AUTH_OIDC_CLIENT_ID: "client",
    AUTH_OIDC_CLIENT_SECRET: undefined,
    AUTH_OIDC_MFA_AMR_VALUES: "otp",
    BIMS_PII_ENCRYPTION_KEY: "configured",
  });

  assert.equal(check.ready, false);
  assert.equal(check.issues.includes("OIDC configuration is partial."), true);
  assert.equal(
    check.issues.includes(
      "AUTH_DEV_BYPASS=true is only permitted when NODE_ENV=development.",
    ),
    true,
  );
});

test("bypass remains opt-in and staging does not inherit development bypass", () => {
  const check = checkDeploymentEnvironment({
    NODE_ENV: "staging",
    DATABASE_URL: "postgres://example.invalid/bis",
    AUTH_SECRET: "configured",
    AUTH_DEV_BYPASS: undefined,
    AUTH_TRUST_HOST: "true",
    AUTH_OIDC_ISSUER: undefined,
    AUTH_OIDC_CLIENT_ID: undefined,
    AUTH_OIDC_CLIENT_SECRET: undefined,
    AUTH_OIDC_MFA_AMR_VALUES: undefined,
    BIMS_PII_ENCRYPTION_KEY: "configured",
  });

  assert.equal(
    check.issues.some((issue) => issue.includes("AUTH_DEV_BYPASS")),
    false,
  );
});
