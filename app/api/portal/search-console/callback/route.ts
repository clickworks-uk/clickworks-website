import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/auth";
import { decodeState, exchangeCode } from "@/lib/portal/search-console";

/*
  Where Google sends the browser back after consent.

  Three things have to be true before anything is stored: the person is
  signed in as staff, the `state` carries our own signature, and Google
  returns a refresh token. Any one missing and this route stores nothing and
  says why on the page it returns to.
*/
export async function GET(request: NextRequest) {
  const session = await auth();
  if (session?.user.role !== "employee") {
    return NextResponse.redirect(new URL("/portal/login", request.nextUrl.origin));
  }

  const code = request.nextUrl.searchParams.get("code");
  const state = request.nextUrl.searchParams.get("state");
  const clientId = state ? decodeState(state) : null;

  if (!clientId) {
    return NextResponse.redirect(new URL("/portal/employee", request.nextUrl.origin));
  }

  const back = new URL(
    `/portal/employee/clients/${clientId}/search-console`,
    request.nextUrl.origin,
  );

  if (!code) {
    back.searchParams.set("error", "cancelled");
    return NextResponse.redirect(back);
  }

  let encrypted: string;
  try {
    encrypted = await exchangeCode(code);
  } catch {
    back.searchParams.set("error", "exchange");
    return NextResponse.redirect(back);
  }

  const response = NextResponse.redirect(back);
  /*
    The token waits in a cookie only until the property is picked, a minute
    or two later. It is already encrypted, and the cookie is httpOnly and
    same-site, so it is never readable by scripts or sent cross-site.
  */
  response.cookies.set("sc_pending", encrypted, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/portal",
    maxAge: 10 * 60,
  });
  return response;
}
