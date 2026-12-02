import { NextRequest, NextResponse } from "next/server";

const SESSION_COOKIE = "editor_session";

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const isAdminPage =
    pathname === "/admin" || pathname.startsWith("/admin/");
  const isAdminApi =
    pathname === "/api/admin" || pathname.startsWith("/api/admin/");
  const isLoginPage = pathname === "/admin/login";
  const isLoginApi = pathname === "/api/admin/auth/login";
  const isLogoutApi = pathname === "/api/admin/auth/logout";
  const isPlatformAdminPage =
    pathname === "/platform-admin" || pathname.startsWith("/platform-admin/");
  const isPlatformAdminApi =
    pathname === "/api/platform-admin" ||
    pathname.startsWith("/api/platform-admin/");
  const isPlatformAdminLoginPage = pathname === "/platform-admin/login";
  const isPlatformAdminLoginApi =
    pathname === "/api/platform-admin/auth/login";
  const isStateChangingRequest = ["POST", "PUT", "PATCH", "DELETE"].includes(
    request.method
  );

  if (
    (isAdminApi || isPlatformAdminApi) &&
    isStateChangingRequest
  ) {
    const origin = request.headers.get("origin");
    if (origin) {
      try {
        if (new URL(origin).origin !== request.nextUrl.origin) {
          return NextResponse.json({ message: "Forbidden" }, { status: 403 });
        }
      } catch {
        return NextResponse.json({ message: "Forbidden" }, { status: 403 });
      }
    }
  }

  const protectsPage = isAdminPage && !isLoginPage;
  const protectsApi = isAdminApi && !isLoginApi && !isLogoutApi;
  const protectsPlatformAdminPage =
    isPlatformAdminPage && !isPlatformAdminLoginPage;
  const protectsPlatformAdminApi =
    isPlatformAdminApi && !isPlatformAdminLoginApi;

  if (
    (protectsPage || protectsApi) &&
    !request.cookies.has(SESSION_COOKIE)
  ) {
    if (protectsApi) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  if (
    (protectsPlatformAdminPage || protectsPlatformAdminApi) &&
    !request.cookies.has("platform_admin_session")
  ) {
    if (protectsPlatformAdminApi) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    return NextResponse.redirect(
      new URL("/platform-admin/login", request.url)
    );
  }

  const response = NextResponse.next();

  if (isAdminPage || isAdminApi || isPlatformAdminPage || isPlatformAdminApi) {
    response.headers.set("Cache-Control", "private, no-store, max-age=0");
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
