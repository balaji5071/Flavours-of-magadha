import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

function getSecretKey() {
  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    throw new Error("JWT_SECRET is not defined in environment variables inside .env.local");
  }
  return new TextEncoder().encode(jwtSecret);
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Protect admin panel routes
  if (pathname.startsWith("/admin")) {
    // Exclude the login page itself to avoid redirect loop
    if (pathname === "/admin/login") {
      return NextResponse.next();
    }

    const token = req.cookies.get("token")?.value;

    if (!token) {
      // Redirect to login page
      const loginUrl = new URL("/admin/login", req.url);
      loginUrl.searchParams.set("from", pathname);
      return NextResponse.redirect(loginUrl);
    }

    try {
      // Verify JWT using 'jose' since 'jsonwebtoken' relies on Node.js APIs not fully available in edge middleware
      const { payload } = await jwtVerify(token, getSecretKey());
      
      const role = payload.role as string;
      const ALLOWED_ADMIN_ROLES = ["admin", "manager", "editor", "staff"];
      
      if (!ALLOWED_ADMIN_ROLES.includes(role)) {
        // Redirect to homepage if authenticated but not authorized
        return NextResponse.redirect(new URL("/", req.url));
      }

      return NextResponse.next();
    } catch (err) {
      console.error("Middleware JWT verification failed:", err);
      const loginUrl = new URL("/admin/login", req.url);
      loginUrl.searchParams.set("from", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // Protect backend administrative API routes
  if (pathname.startsWith("/api/admin")) {
    const token = req.cookies.get("token")?.value;

    if (!token) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    try {
      const { payload } = await jwtVerify(token, getSecretKey());
      const role = payload.role as string;
      const ALLOWED_ADMIN_ROLES = ["admin", "manager", "editor", "staff"];

      if (!ALLOWED_ADMIN_ROLES.includes(role)) {
        return NextResponse.json({ error: "Forbidden access" }, { status: 403 });
      }

      return NextResponse.next();
    } catch {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
