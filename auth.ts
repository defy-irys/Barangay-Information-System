import NextAuth from "next-auth";
import type { OIDCConfig } from "next-auth/providers";
import Credentials from "next-auth/providers/credentials";
import { NextResponse } from "next/server";
import { normalizeBarangayScopeIds } from "@/lib/auth/access-attributes";
import { createAdminCredentialsProvider } from "@/lib/auth/credentials-provider";
import {
  DEVELOPMENT_BYPASS_PROVIDER_ID,
  DEVELOPMENT_BYPASS_SCOPE_ID,
  DEVELOPMENT_BYPASS_USER_ID,
  isDevelopmentBypassEnabled,
} from "@/lib/auth/development-bypass";
import {
  getModuleReadPermissionForPath,
  hasPermission,
  isAdminRoleId,
} from "@/lib/auth/rbac";
import {
  getAllowedOidcMfaMethods,
  getAuthCapabilities,
} from "@/lib/auth/provider-configuration";
import { isOidcSignInAllowed } from "@/lib/auth/sign-in-policy";

type AdminOidcProfile = Record<string, unknown> & {
  sub: string;
  name?: string;
  email?: string;
  picture?: string;
};

function getOidcProvider(): OIDCConfig<AdminOidcProfile> | null {
  const issuer = process.env.AUTH_OIDC_ISSUER;
  const clientId = process.env.AUTH_OIDC_CLIENT_ID;
  const clientSecret = process.env.AUTH_OIDC_CLIENT_SECRET;
  const capabilities = getAuthCapabilities();

  if (
    !capabilities.oidcConfigured ||
    !capabilities.oidcMfaConfigured ||
    !capabilities.secretConfigured ||
    !capabilities.hostTrusted ||
    !issuer ||
    !clientId ||
    !clientSecret
  ) {
    return null;
  }

  const issuerUrl = new URL(issuer);
  if (
    issuerUrl.username ||
    issuerUrl.password ||
    issuerUrl.search ||
    issuerUrl.hash ||
    (process.env.NODE_ENV === "production" && issuerUrl.protocol !== "https:")
  ) {
    throw new Error("AUTH_OIDC_ISSUER must be a clean HTTPS issuer URL in production.");
  }

  const roleClaim = process.env.AUTH_OIDC_ROLE_CLAIM || "role";
  const scopeClaim = process.env.AUTH_OIDC_SCOPE_CLAIM || "barangay_scope_ids";
  const mfaAmrClaim = process.env.AUTH_OIDC_MFA_AMR_CLAIM || "amr";
  if (
    !/^[A-Za-z0-9._-]+$/.test(roleClaim) ||
    !/^[A-Za-z0-9._-]+$/.test(scopeClaim) ||
    !/^[A-Za-z0-9._-]+$/.test(mfaAmrClaim)
  ) {
    throw new Error("OIDC role, scope, and MFA claims must be single claim names.");
  }

  return {
    id: "barangay-oidc",
    name: "Organization SSO",
    type: "oidc",
    issuer,
    clientId,
    clientSecret,
    checks: ["pkce", "state", "nonce"],
    profile(profile) {
      const claim = profile[roleClaim];
      return {
        id: profile.sub,
        name: typeof profile.name === "string" ? profile.name : undefined,
        email: typeof profile.email === "string" ? profile.email : undefined,
        image: typeof profile.picture === "string" ? profile.picture : undefined,
        role: isAdminRoleId(claim) ? claim : undefined,
        barangayScopeIds: normalizeBarangayScopeIds(profile[scopeClaim]) ?? undefined,
      };
    },
  };
}

const oidcProvider = getOidcProvider();
const credentialsProvider = createAdminCredentialsProvider(null);
const developmentBypassProvider = isDevelopmentBypassEnabled()
  ? Credentials({
      id: DEVELOPMENT_BYPASS_PROVIDER_ID,
      name: "Development administrator bypass",
      credentials: {},
      authorize() {
        if (!isDevelopmentBypassEnabled()) {
          return null;
        }

        return {
          id: DEVELOPMENT_BYPASS_USER_ID,
          name: "Development Administrator (God)",
          email: "development-bypass@local.invalid",
          role: "system-administrator",
          barangayScopeIds: [DEVELOPMENT_BYPASS_SCOPE_ID],
        };
      },
    })
  : null;
const publicPaths = [
  "/login",
  "/api/v1/health",
  "/api/v1/readiness",
  "/api/v1/auth/capabilities",
];

function isPublicPath(pathname: string): boolean {
  return (
    publicPaths.includes(pathname) ||
    pathname === "/api/auth" ||
    pathname.startsWith("/api/auth/")
  );
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...(process.env.AUTH_SECRET
    ? {}
    : process.env.NODE_ENV !== "production"
      ? {
          secret:
            "bis-development-only-secret-not-for-production-use",
        }
      : {}),
  ...(process.env.AUTH_TRUST_HOST === "true" ? { trustHost: true } : {}),
  providers: [
    credentialsProvider,
    ...(oidcProvider ? [oidcProvider] : []),
    ...(developmentBypassProvider ? [developmentBypassProvider] : []),
  ],
  pages: { signIn: "/login" },
  session: { strategy: "jwt", maxAge: 60 * 60 },
  callbacks: {
    signIn({ user, account, profile }) {
      if (
        isDevelopmentBypassEnabled() &&
        account?.provider === DEVELOPMENT_BYPASS_PROVIDER_ID &&
        user.id === DEVELOPMENT_BYPASS_USER_ID
      ) {
        return true;
      }

      return isOidcSignInAllowed({
        provider: account?.provider,
        userId: user.id,
        role: user.role,
        barangayScopeIds: user.barangayScopeIds,
        profile,
        mfaAmrClaim: process.env.AUTH_OIDC_MFA_AMR_CLAIM || "amr",
        allowedMfaMethods: getAllowedOidcMfaMethods(),
      });
    },
    jwt({ token, user }) {
      if (user) {
        const barangayScopeIds = normalizeBarangayScopeIds(
          user.barangayScopeIds,
        );
        if (user.id && isAdminRoleId(user.role) && barangayScopeIds) {
          token.sub = user.id;
          token.role = user.role;
          token.barangayScopeIds = barangayScopeIds;
        } else {
          delete token.sub;
          delete token.role;
          delete token.barangayScopeIds;
        }
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        if (token.sub) {
          session.user.id = token.sub;
        }
        if (isAdminRoleId(token.role)) {
          session.user.role = token.role;
        } else {
          delete session.user.role;
        }
        const barangayScopeIds = normalizeBarangayScopeIds(
          token.barangayScopeIds,
        );
        if (barangayScopeIds) {
          session.user.barangayScopeIds = barangayScopeIds;
        } else {
          delete session.user.barangayScopeIds;
        }
      }
      return session;
    },
    authorized({ auth: session, request }) {
      const { pathname, search } = request.nextUrl;
      if (isPublicPath(pathname)) {
        return true;
      }

      const user = session?.user;
      const role = user?.role;
      if (
        isDevelopmentBypassEnabled() &&
        user?.id === "development-bypass"
      ) {
        return true;
      }

      if (
        !user?.id ||
        !isAdminRoleId(role) ||
        !normalizeBarangayScopeIds(user.barangayScopeIds)
      ) {
        if (pathname.startsWith("/api/")) {
          return Response.json(
            { error: { code: "UNAUTHENTICATED", message: "Sign-in is required." } },
            { status: 401, headers: { "Cache-Control": "no-store" } },
          );
        }

        const loginUrl = new URL("/login", request.url);
        loginUrl.searchParams.set("callbackUrl", `${pathname}${search}`);
        return NextResponse.redirect(loginUrl);
      }

      const requiredPermission = getModuleReadPermissionForPath(pathname);
      if (requiredPermission && !hasPermission(role, requiredPermission)) {
        if (pathname.startsWith("/api/")) {
          return Response.json(
            { error: { code: "FORBIDDEN", message: "You do not have permission." } },
            { status: 403, headers: { "Cache-Control": "no-store" } },
          );
        }

        return NextResponse.redirect(new URL("/?access=denied", request.url));
      }

      return true;
    },
  },
});
