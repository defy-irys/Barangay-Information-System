import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

const ENCRYPTION_KEY_ENV = "BIMS_PII_ENCRYPTION_KEY";
const LEGACY_ENVELOPE_VERSION = "v1";
const ENVELOPE_VERSION = "v2";
const KEY_BYTES = 32;
const IV_BYTES = 12;
const AUTH_TAG_BYTES = 16;
const LEGACY_AUTHENTICATED_CONTEXT = Buffer.from("bims-pii:v1", "utf8");

export interface PiiEncryptionContext {
  recordId: string;
  field: string;
}

function authenticatedContext(context: PiiEncryptionContext): Buffer {
  if (!context.recordId || !context.field) {
    throw new Error("PII encryption context requires recordId and field.");
  }
  return Buffer.from(`bims-pii:v2:${context.recordId}:${context.field}`, "utf8");
}

function getEncryptionKey(): Buffer {
  const encodedKey = process.env[ENCRYPTION_KEY_ENV];
  if (!encodedKey || !/^[A-Za-z0-9+/]+={0,2}$/.test(encodedKey)) {
    throw new Error(`${ENCRYPTION_KEY_ENV} must be a base64-encoded 32-byte key.`);
  }

  const key = Buffer.from(encodedKey, "base64");
  if (
    key.length !== KEY_BYTES ||
    key.toString("base64") !== encodedKey
  ) {
    throw new Error(`${ENCRYPTION_KEY_ENV} must be a base64-encoded 32-byte key.`);
  }

  return key;
}

export function encryptPii(
  value: string,
  context: PiiEncryptionContext,
): string {
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv("aes-256-gcm", getEncryptionKey(), iv);
  cipher.setAAD(authenticatedContext(context));
  const ciphertext = Buffer.concat([
    cipher.update(value, "utf8"),
    cipher.final(),
  ]);
  const authenticationTag = cipher.getAuthTag();

  return [
    ENVELOPE_VERSION,
    iv.toString("base64"),
    authenticationTag.toString("base64"),
    ciphertext.toString("base64"),
  ].join(".");
}

export function decryptPii(
  envelope: string,
  context?: PiiEncryptionContext,
): string {
  const [version, encodedIv, encodedTag, encodedCiphertext, ...extra] =
    envelope.split(".");
  if (
    (version !== ENVELOPE_VERSION && version !== LEGACY_ENVELOPE_VERSION) ||
    !encodedIv ||
    !encodedTag ||
    encodedCiphertext === undefined ||
    extra.length > 0
  ) {
    throw new Error("PII ciphertext has an unsupported or invalid envelope.");
  }

  const iv = Buffer.from(encodedIv, "base64");
  const authenticationTag = Buffer.from(encodedTag, "base64");
  const ciphertext = Buffer.from(encodedCiphertext, "base64");
  if (iv.length !== IV_BYTES || authenticationTag.length !== AUTH_TAG_BYTES) {
    throw new Error("PII ciphertext has an invalid envelope.");
  }

  if (version === ENVELOPE_VERSION && !context) {
    throw new Error("PII decryption requires recordId and field context.");
  }

  const aad =
    version === LEGACY_ENVELOPE_VERSION
      ? LEGACY_AUTHENTICATED_CONTEXT
      : authenticatedContext(context as PiiEncryptionContext);
  const decipher = createDecipheriv("aes-256-gcm", getEncryptionKey(), iv);
  decipher.setAAD(aad);
  decipher.setAuthTag(authenticationTag);
  return Buffer.concat([
    decipher.update(ciphertext),
    decipher.final(),
  ]).toString("utf8");
}
