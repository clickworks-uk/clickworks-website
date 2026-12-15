import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/auth";
import { decodeState, exchangeCode, encryptToken } from "@/lib/portal/meta";

/*
  Where Facebook sends the browser back after consent.

  Same three conditions as the Search Console callback: the person is
  signed in as staff, the `state` carries our own signature, and the code
  exchanges for a token. Anything missing and this stores nothing.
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
    `/portal/employee/clients/${clientId}/meta`,
    request.nextUrl.origin,
  );

  // The person pressed Cancel on Facebook's dialog.
  if (!code) {
    back.searchParams.set("error", "cancelled");
    return NextResponse.redirect(back);
  }

  let userToken: string;
  try {
    userToken = await exchangeCode(code);
  } catch {
    back.searchParams.set("error", "exchange");
    return NextResponse.redirect(back);
  }

  const response = NextResponse.redirect(back);
  /*
    The user token waits in a cookie only until a Page is picked, a minute
    or two later, and is encrypted before it goes in. What gets stored
    afterwards is the Page token, not this one.
  */
  response.cookies.set("meta_pending", encryptToken(userToken), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/portal",
    maxAge: 10 * 60,
  });
  return response;
}
