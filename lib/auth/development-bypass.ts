export const DEVELOPMENT_BYPASS_PROVIDER_ID = "development-bypass";
export const DEVELOPMENT_BYPASS_USER_ID = "development-bypass";
export const DEVELOPMENT_BYPASS_SCOPE_ID =
  "00000000-0000-4000-8000-000000000000";

export function isDevelopmentBypassEnabled(): boolean {
  return (
    process.env.NODE_ENV === "development" &&
    process.env.AUTH_DEV_BYPASS === "true"
  );
}
