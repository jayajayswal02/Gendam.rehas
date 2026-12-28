import { NextRequest, NextResponse } from "next/server";

const ADMIN_COOKIE_NAME = "gendam-admin-session";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const sessionCookie = req.cookies.get(ADMIN_COOKIE_NAME)?.value;

  // Keep all admin screens on the canonical browser URL: /dashboard.
  if (pathname === "/dashboard" || pathname.startsWith("/dashboard/")) {
    if (!sessionCookie) {
      const loginUrl = new URL("/admin/login", req.url);
      loginUrl.searchParams.set("next", "/dashboard");
      return NextResponse.redirect(loginUrl);
    }

    const sectionCookie = req.cookies.get("gendam-admin-section")?.value;
    const section =
      sectionCookie && sectionCookie.startsWith("/admin/")
        ? sectionCookie
        : "/admin/dashboard";
    return NextResponse.rewrite(new URL(section, req.url));
  }

  // Protect /admin routes (redirect unauthenticated requests to /admin/login)
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    const isLoginPage = pathname === "/admin/login";

    if (!sessionCookie && !isLoginPage) {
      const loginUrl = new URL("/admin/login", req.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (sessionCookie && !isLoginPage) {
      const sectionUrl = pathname === "/admin" ? "/admin/dashboard" : pathname;
      const response = NextResponse.redirect(new URL("/dashboard", req.url));
      response.cookies.set("gendam-admin-section", sectionUrl, {
        path: "/",
        maxAge: 60 * 60 * 24,
        sameSite: "lax",
      });
      return response;
    }
    return NextResponse.next();
  }

  // Bilingual routing for /en and /hi
  const requestHeaders = new Headers(req.headers);
  let routeLang: "en" | "hi" | null = null;
  let strippedPath: string | null = null;

  if (pathname === "/hi") {
    routeLang = "hi";
  } else if (pathname.startsWith("/hi/")) {
    routeLang = "hi";
    strippedPath = pathname.slice(3) || "/";
  } else if (pathname === "/en") {
    routeLang = "en";
  } else if (pathname.startsWith("/en/")) {
    routeLang = "en";
    strippedPath = pathname.slice(3) || "/";
  }

  if (routeLang) {
    requestHeaders.set("x-gendam-lang", routeLang);
    const res = strippedPath
      ? NextResponse.rewrite(new URL(strippedPath, req.url), {
          request: { headers: requestHeaders },
        })
      : NextResponse.next({
          request: { headers: requestHeaders },
        });
    res.cookies.set("gendam-lang", routeLang, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    });
    return res;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/en", "/en/:path*", "/hi", "/hi/:path*", "/dashboard", "/dashboard/:path*", "/admin", "/admin/:path*"],
};
