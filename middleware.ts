import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const JWT_SECRET = process.env.JWT_SECRET as string;
if (!JWT_SECRET) {
  throw new Error("JWT_SECRET is not defined in environment variables");
}

// Convert JWT_SECRET to Uint8Array for jose
const secretKey = new TextEncoder().encode(JWT_SECRET);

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
      const { payload } = await jwtVerify(token, secretKey);
      
      const role = payload.role as string;
      
      if (role !== "admin" && role !== "staff") {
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
      const { payload } = await jwtVerify(token, secretKey);
      const role = payload.role as string;

      if (role !== "admin" && role !== "staff") {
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
