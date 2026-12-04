import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

const ENCRYPTION_KEY_ENV = "BIMS_PII_ENCRYPTION_KEY";
const ENVELOPE_VERSION = "v1";
const KEY_BYTES = 32;
const IV_BYTES = 12;
const AUTH_TAG_BYTES = 16;
const AUTHENTICATED_CONTEXT = Buffer.from("bims-pii:v1", "utf8");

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

export function encryptPii(value: string): string {
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv("aes-256-gcm", getEncryptionKey(), iv);
  cipher.setAAD(AUTHENTICATED_CONTEXT);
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

export function decryptPii(envelope: string): string {
  const [version, encodedIv, encodedTag, encodedCiphertext, ...extra] =
    envelope.split(".");
  if (
    version !== ENVELOPE_VERSION ||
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

  const decipher = createDecipheriv("aes-256-gcm", getEncryptionKey(), iv);
  decipher.setAAD(AUTHENTICATED_CONTEXT);
  decipher.setAuthTag(authenticationTag);
  return Buffer.concat([
    decipher.update(ciphertext),
    decipher.final(),
  ]).toString("utf8");
}
