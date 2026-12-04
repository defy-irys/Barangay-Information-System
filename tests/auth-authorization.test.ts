import assert from "node:assert/strict";
import test from "node:test";
import { ApiError } from "../lib/backend/api-error";
import {
  requirePermission,
  requireResourcePermission,
  type AuthenticatedPrincipal,
} from "../lib/auth/authorization-policy";
import { normalizeBarangayScopeIds } from "../lib/auth/access-attributes";

const scopeA = "550e8400-e29b-41d4-a716-446655440000";
const scopeB = "550e8400-e29b-41d4-a716-446655440001";

const encoder: AuthenticatedPrincipal = {
  userId: "encoder",
  role: "barangay-encoder",
  attributes: { barangayScopeIds: [scopeA] },
};

const focalPerson: AuthenticatedPrincipal = {
  userId: "dilg-focal",
  role: "dilg-city-municipality-focal-person",
  attributes: { barangayScopeIds: [scopeA] },
};

function assertApiError(action: () => unknown, status: number): void {
  assert.throws(action, (error: unknown) => {
    assert.ok(error instanceof ApiError);
    assert.equal(error.status, status);
    return true;
  });
}

test("requires both the role permission and matching barangay scope", () => {
  assert.equal(
    requireResourcePermission(encoder, "inhabitants:read", {
      barangayScopeId: scopeA,
      classification: "confidential",
    }),
    encoder,
  );

  assertApiError(
    () =>
      requireResourcePermission(encoder, "inhabitants:read", {
        barangayScopeId: scopeB,
        classification: "confidential",
      }),
    403,
  );

  assertApiError(
    () =>
      requireResourcePermission(encoder, "system:users:manage", {
        barangayScopeId: scopeA,
        classification: "internal",
      }),
    403,
  );
});

test("keeps restricted VAWC records denied until a designated role is provisioned", () => {
  assertApiError(
    () =>
      requireResourcePermission(focalPerson, "vawc:read", {
        barangayScopeId: scopeA,
        classification: "restricted-vawc",
      }),
    403,
  );
});

test("fails closed for missing principals and invalid scope attributes", () => {
  assertApiError(() => requirePermission(null, "inhabitants:read"), 401);
  assert.equal(normalizeBarangayScopeIds([]), null);
  assert.equal(normalizeBarangayScopeIds(["not-a-scope-id"]), null);
  assert.deepEqual(
    normalizeBarangayScopeIds([scopeA.toUpperCase(), scopeA]),
    [scopeA],
  );
});
