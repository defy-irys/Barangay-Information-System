export function hasRequiredOidcMfa(
  profile: unknown,
  claimName: string,
  allowedMethods: readonly string[],
): boolean {
  if (
    !profile ||
    typeof profile !== "object" ||
    !/^[A-Za-z0-9._-]+$/.test(claimName) ||
    allowedMethods.length === 0
  ) {
    return false;
  }

  const methods = (profile as Record<string, unknown>)[claimName];
  if (
    !Array.isArray(methods) ||
    !methods.every((method) => typeof method === "string")
  ) {
    return false;
  }

  const allowed = new Set(allowedMethods.map((method) => method.toLowerCase()));
  return methods.some(
    (method) => typeof method === "string" && allowed.has(method.toLowerCase()),
  );
}
