import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/lib/auth/config";

/*
  A first pass, not the guard that matters. It keeps signed-out visitors off
  the portal without each page having to render first, but the real check is
  in lib/auth/guards.ts, inside the pages themselves — middleware only sees
  the routes its matcher happens to cover.
*/
const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const { pathname } = req.nextUrl;

  // The login screen and the Auth.js endpoints have to stay reachable.
  if (pathname.startsWith("/portal/login")) return NextResponse.next();

  const user = req.auth?.user;
  if (!user) {
    // Each portal has its own front door.
    const door = pathname.startsWith("/portal/client") ? "/client" : "/portal/login";
    const url = new URL(door, req.nextUrl.origin);
    return NextResponse.redirect(url);
  }

  if (pathname.startsWith("/portal/employee") && user.role !== "employee") {
    return NextResponse.redirect(new URL("/portal", req.nextUrl.origin));
  }
  if (pathname.startsWith("/portal/client") && user.role !== "client") {
    return NextResponse.redirect(new URL("/portal", req.nextUrl.origin));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/portal/:path*"],
};
