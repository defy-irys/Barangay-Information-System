import { apiErrorResponse, ApiError, apiSuccessResponse } from "@/lib/backend/api-error";

export function GET(): Response {
  const databaseConfigured = Boolean(process.env.DATABASE_URL);

  if (!databaseConfigured) {
    return apiErrorResponse(
      new ApiError(
        503,
        "SERVICE_UNAVAILABLE",
        "The application is not ready because persistent storage is not configured.",
      ),
    );
  }

  return apiSuccessResponse({
    status: "ready",
    service: "barangay-information-system",
    apiVersion: 1,
  });
}
