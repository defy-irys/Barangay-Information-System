import {
  apiErrorResponse,
  ApiError,
  apiSuccessResponse,
} from "@/lib/backend/api-error";
import { checkDeploymentEnvironment, currentDeploymentEnvironment } from "@/lib/backend/deployment-environment";

export function GET(): Response {
  const check = checkDeploymentEnvironment(currentDeploymentEnvironment());

  if (!check.ready) {
    return apiErrorResponse(
      new ApiError(
        503,
        "SERVICE_UNAVAILABLE",
        "The application is not ready.",
      ),
    );
  }

  return apiSuccessResponse({
    status: "ready",
    service: "barangay-information-system",
    apiVersion: 1,
    environment: check.production ? "production" : "non-production",
  });
}
