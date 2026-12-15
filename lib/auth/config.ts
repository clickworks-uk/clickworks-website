import type { NextAuthConfig } from "next-auth";

/*
  The half of the Auth.js config that must run anywhere, including the edge
  middleware. It names no database and no bcrypt, because neither works in
  that runtime. Everything that needs them lives in auth.ts.
*/
export const authConfig = {
  session: {
    strategy: "jwt",
    // Eight hours: a working day. A portal that holds invoices and a
    // client's search data should not keep you signed in for a month.
    maxAge: 8 * 60 * 60,
  },
  pages: {
    signIn: "/portal/login",
    error: "/portal/login",
  },
  callbacks: {
    /*
      The token is the only thing middleware can read, so the role and the
      client id ride along in it. They are set once, at sign-in, from the
      database row — never from anything the browser sent.
    */
    jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.clientId = user.clientId ?? null;
        token.name = user.name;
      }
      return token;
    },
    session({ session, token }) {
      session.user.id = token.sub ?? "";
      session.user.role = token.role;
      session.user.clientId = token.clientId;
      return session;
    },
  },
  providers: [],
} satisfies NextAuthConfig;
