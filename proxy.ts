import { auth } from "@/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const isLoggedIn = !!req.auth;
  const { pathname } = req.nextUrl;

  // Пропускаем публичные файлы из public/
  // Например: /images/logo.png, /hero-bg.jpg, /robots.txt и т.д.
  const isPublicFile =
    pathname.startsWith("/images/") ||
    pathname.startsWith("/favicon") ||
    pathname.includes(".");

  if (isPublicFile) {
    return NextResponse.next();
  }

  const publicRoutes = ["/login", "/api/auth", "/"];

  const isPublic = publicRoutes.some(
    (route) => pathname === route || pathname.startsWith(route + "/")
  );

  if (!isLoggedIn && !isPublic) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isLoggedIn && (pathname === "/login" || pathname === "/")) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};