export const ADMIN_MODULES = [
  { id: "overview", name: "Dashboard", href: "/" },
  { id: "inhabitants", name: "Inhabitants", href: "/profiling" },
  { id: "certifications", name: "Certificates", href: "/certifications" },
  { id: "helpdesk", name: "Helpdesk & Blotter", href: "/helpdesk-blotter" },
  { id: "assets", name: "Asset Management", href: "/assets" },
  { id: "disaster", name: "Disaster Resilience", href: "/disaster-resilience" },
  { id: "gad", name: "Gender & Development", href: "/gad-monitoring" },
  { id: "ordinances", name: "Ordinances", href: "/ordinances" },
  { id: "portal", name: "Public Portal CMS", href: "/public-portal" },
  { id: "development", name: "Development Plan", href: "/development-plan" },
  { id: "institutions", name: "Barangay Institutions", href: "/institutions" },
  { id: "financials", name: "Financial Management", href: "/financials" },
] as const;

export type AdminModuleId = (typeof ADMIN_MODULES)[number]["id"];
export type PermissionAction = "read" | "create" | "update" | "approve";
export type AdminPermission =
  | `${AdminModuleId}:${PermissionAction}`
  | "vawc:read"
  | "vawc:create"
  | "vawc:update"
  | "system:users:manage"
  | "system:settings:manage";

export const ADMIN_ROLE_IDS = [
  "barangay-encoder",
  "dilg-city-municipality-focal-person",
  "dilg-huc-system-administrator",
  "dilg-provincial-system-administrator",
  "dilg-provincial-focal-person",
  "dilg-regional-system-administrator",
  "dilg-regional-focal-person",
  "system-administrator",
  "program-administrator",
] as const;

export type AdminRoleId = (typeof ADMIN_ROLE_IDS)[number];

export function isAdminRoleId(value: unknown): value is AdminRoleId {
  return (
    typeof value === "string" &&
    (ADMIN_ROLE_IDS as readonly string[]).includes(value)
  );
}

export interface AdminProfile {
  name: string;
  title: string;
  summary: string;
  permissions: readonly AdminPermission[];
}

function modulePermission<M extends AdminModuleId, A extends PermissionAction>(
  module: M,
  action: A,
): `${M}:${A}` {
  return `${module}:${action}`;
}

const allModuleReadPermissions = ADMIN_MODULES.map(({ id }) =>
  modulePermission(id, "read"),
);
const barangayEncoderPermissions: AdminPermission[] = [
  "overview:read",
  "inhabitants:read",
  "inhabitants:create",
  "inhabitants:update",
  "certifications:read",
  "certifications:create",
  "helpdesk:read",
  "helpdesk:create",
  "helpdesk:update",
  "institutions:read",
];
const systemAdministratorPermissions: AdminPermission[] = [
  ...allModuleReadPermissions,
  "system:users:manage",
];

export const ADMIN_PROFILES: Record<AdminRoleId, AdminProfile> = {
  "barangay-encoder": {
    name: "Users / Encoders",
    title: "Barangay Officials",
    summary:
      "Create and maintain assigned barangay records and submit operational requests.",
    permissions: barangayEncoderPermissions,
  },
  "dilg-city-municipality-focal-person": {
    name: "DILG City/Municipality LGU-BIMS/BIS Focal Person",
    title: "C/MLGOO",
    summary: "Review BIMS/BIS records for assigned barangay scopes.",
    permissions: allModuleReadPermissions,
  },
  "dilg-huc-system-administrator": {
    name: "DILG HUC System Administrator",
    title: "Designated LGUSS Technical Personnel",
    summary: "Review assigned data and manage local system user access.",
    permissions: systemAdministratorPermissions,
  },
  "dilg-provincial-system-administrator": {
    name: "DILG Provincial System Administrator",
    title: "Designated LGUSS Technical Personnel",
    summary: "Review assigned data and manage provincial system user access.",
    permissions: systemAdministratorPermissions,
  },
  "dilg-provincial-focal-person": {
    name: "DILG Provincial LGUSS-BIMS/BIS Focal Person",
    title: "Provincial Office",
    summary: "Review BIMS/BIS records for assigned barangay scopes.",
    permissions: allModuleReadPermissions,
  },
  "dilg-regional-system-administrator": {
    name: "DILG Regional System Administrator",
    title: "RICTU",
    summary: "Review assigned data and manage regional system user access.",
    permissions: systemAdministratorPermissions,
  },
  "dilg-regional-focal-person": {
    name: "DILG Regional LGUSS-BIMS/BIS Focal Person",
    title: "Regional Office",
    summary: "Review BIMS/BIS records for assigned barangay scopes.",
    permissions: allModuleReadPermissions,
  },
  "system-administrator": {
    name: "System Administrator",
    title: "ISTMS",
    summary: "Manage system settings and user access; operational data is read-only.",
    permissions: [
      ...allModuleReadPermissions,
      "system:users:manage",
      "system:settings:manage",
    ],
  },
  "program-administrator": {
    name: "Program Administrator",
    title: "Program oversight",
    summary: "Review program data across assigned barangay scopes.",
    permissions: allModuleReadPermissions,
  },
};

export function hasPermission(
  role: AdminRoleId,
  permission: AdminPermission,
): boolean {
  return ADMIN_PROFILES[role].permissions.includes(permission);
}

const ROUTE_MODULE_ALIASES: Record<string, AdminModuleId> = {
  "/inhabitants": "inhabitants",
  "/bips": "inhabitants",
  "/bcis": "certifications",
  "/kpisbh": "helpdesk",
  "/bams": "assets",
  "/bgadpbms": "gad",
  "/api/v1/residents": "inhabitants",
};

export function getModuleReadPermissionForPath(
  pathname: string,
): AdminPermission | null {
  const moduleId =
    Object.entries(ROUTE_MODULE_ALIASES).find(
      ([path]) => pathname === path || pathname.startsWith(`${path}/`),
    )?.[1] ??
    ADMIN_MODULES.find(
      ({ href }) => pathname === href || pathname.startsWith(`${href}/`),
    )?.id;

  return moduleId ? modulePermission(moduleId, "read") : null;
}

export function getModulePermissionForPath(
  pathname: string,
  method: string,
): AdminPermission | null {
  if (pathname.startsWith("/api/v1/residents")) {
    if (method === "GET") return "inhabitants:read";
    if (method === "POST") return "inhabitants:create";
    if (method === "PATCH") return "inhabitants:update";
    return null;
  }

  if (method !== "GET") return null;
  return getModuleReadPermissionForPath(pathname);
}

export function getAccessibleModules(role: AdminRoleId) {
  return ADMIN_MODULES.filter(({ id }) => hasPermission(role, `${id}:read`));
}
