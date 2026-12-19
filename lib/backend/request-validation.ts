import { z } from "zod";
import { ApiError } from "./api-error";

const MAX_JSON_BODY_BYTES = 1024 * 1024;

export async function parseJsonBody<Schema extends z.ZodType>(
  request: Request,
  schema: Schema,
): Promise<z.output<Schema>> {
  const contentType = request.headers
    .get("content-type")
    ?.split(";", 1)[0]
    .trim()
    .toLowerCase();
  if (contentType !== "application/json") {
    throw new ApiError(
      415,
      "UNSUPPORTED_MEDIA_TYPE",
      "Request content type must be application/json.",
    );
  }

  const contentLength = request.headers.get("content-length");
  if (
    contentLength &&
    Number.isFinite(Number(contentLength)) &&
    Number(contentLength) > MAX_JSON_BODY_BYTES
  ) {
    throw new ApiError(
      413,
      "PAYLOAD_TOO_LARGE",
      "Request body exceeds the 1 MB limit.",
    );
  }

  let body: unknown;

  try {
    const rawBody = await request.text();
    if (new TextEncoder().encode(rawBody).byteLength > MAX_JSON_BODY_BYTES) {
      throw new ApiError(
        413,
        "PAYLOAD_TOO_LARGE",
        "Request body exceeds the 1 MB limit.",
      );
    }
    body = JSON.parse(rawBody);
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError(400, "INVALID_JSON", "Request body must be valid JSON.");
  }

  const result = schema.safeParse(body);

  if (!result.success) {
    throw new ApiError(
      422,
      "VALIDATION_FAILED",
      "Request validation failed.",
      result.error.issues.map(({ path, message }) => ({
        path: path.map((part) =>
          typeof part === "symbol" ? part.toString() : part,
        ),
        message,
      })),
    );
  }

  return result.data;
}
