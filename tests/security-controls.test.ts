import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import test from "node:test";
import { decryptPii, encryptPii } from "../lib/backend/pii-encryption";
import { hasRequiredOidcMfa } from "../lib/auth/oidc-mfa";
import { isDevelopmentBypassEnabled } from "../lib/auth/development-bypass";
import {
  ADMIN_PROFILES,
  ADMIN_ROLE_IDS,
  hasPermission,
} from "../lib/auth/rbac";

test("PII encryption round-trips and uses a unique authenticated envelope", () => {
  const previousKey = process.env.BIMS_PII_ENCRYPTION_KEY;
  process.env.BIMS_PII_ENCRYPTION_KEY = randomBytes(32).toString("base64");

  try {
    const context = { recordId: "resident-1", field: "full_name" };
    const first = encryptPii("Ada Example", context);
    const second = encryptPii("Ada Example", context);
    assert.notEqual(first, second);
    assert.equal(first.includes("Ada Example"), false);
    assert.equal(decryptPii(first, context), "Ada Example");

    const parts = first.split(".");
    parts[2] = `${parts[2][0] === "A" ? "B" : "A"}${parts[2].slice(1)}`;
    assert.throws(() => decryptPii(parts.join("."), context));
  } finally {
    if (previousKey === undefined) {
      delete process.env.BIMS_PII_ENCRYPTION_KEY;
    } else {
      process.env.BIMS_PII_ENCRYPTION_KEY = previousKey;
    }
  }
});

test("PII encryption fails closed when the key is missing or malformed", () => {
  const previousKey = process.env.BIMS_PII_ENCRYPTION_KEY;
  try {
    delete process.env.BIMS_PII_ENCRYPTION_KEY;
    assert.throws(
      () => encryptPii("private data", { recordId: "resident-1", field: "full_name" }),
      /BIMS_PII_ENCRYPTION_KEY/,
    );

    process.env.BIMS_PII_ENCRYPTION_KEY = "not-a-key";
    assert.throws(
      () => encryptPii("private data", { recordId: "resident-1", field: "full_name" }),
      /BIMS_PII_ENCRYPTION_KEY/,
    );
  } finally {
    if (previousKey === undefined) {
      delete process.env.BIMS_PII_ENCRYPTION_KEY;
    } else {
      process.env.BIMS_PII_ENCRYPTION_KEY = previousKey;
    }
  }
});

test("development bypass is enabled only by explicit local opt-in", () => {
  const mutableEnvironment = process.env as Record<string, string | undefined>;
  const previousNodeEnv = mutableEnvironment.NODE_ENV;
  const previousBypass = process.env.AUTH_DEV_BYPASS;
  try {
    mutableEnvironment.NODE_ENV = "development";
    delete process.env.AUTH_DEV_BYPASS;
    assert.equal(isDevelopmentBypassEnabled(), false);
    process.env.AUTH_DEV_BYPASS = "true";
    assert.equal(isDevelopmentBypassEnabled(), true);
    mutableEnvironment.NODE_ENV = "staging";
    assert.equal(isDevelopmentBypassEnabled(), false);
  } finally {
    if (previousNodeEnv !== undefined) {
      mutableEnvironment.NODE_ENV = previousNodeEnv;
    } else {
      delete mutableEnvironment.NODE_ENV;
    }
    if (previousBypass === undefined) delete process.env.AUTH_DEV_BYPASS;
    else process.env.AUTH_DEV_BYPASS = previousBypass;
  }
});

test("OIDC sign-in requires an allowed MFA method claim", () => {
  assert.equal(
    hasRequiredOidcMfa({ amr: ["pwd", "otp"] }, "amr", ["otp", "sms"]),
    true,
  );
  assert.equal(
    hasRequiredOidcMfa({ amr: ["pwd", "sms"] }, "amr", ["otp", "sms"]),
    true,
  );
  assert.equal(
    hasRequiredOidcMfa({ amr: ["pwd"] }, "amr", ["otp", "sms"]),
    false,
  );
  assert.equal(hasRequiredOidcMfa({ amr: "otp" }, "amr", ["otp"]), false);
  assert.equal(hasRequiredOidcMfa({ amr: ["otp"] }, "amr", []), false);
});

test("requested role profiles exist and elevated permissions are limited", () => {
  assert.equal(ADMIN_ROLE_IDS.length, 9);
  assert.deepEqual(Object.keys(ADMIN_PROFILES).sort(), [...ADMIN_ROLE_IDS].sort());
  assert.equal(hasPermission("barangay-encoder", "inhabitants:create"), true);
  assert.equal(hasPermission("barangay-encoder", "system:users:manage"), false);
  assert.equal(
    hasPermission("dilg-city-municipality-focal-person", "inhabitants:create"),
    false,
  );
  assert.equal(
    hasPermission("system-administrator", "system:settings:manage"),
    true,
  );
});
