import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { eq } from "drizzle-orm";
import { authConfig } from "@/lib/auth/config";
import { readChallenge, verifyTotp } from "@/lib/auth/totp";
import { findUserById, spendRecoveryCode } from "@/lib/auth/users";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";

/*
  Sign-in is two steps and this provider is the second one.

  The first step — email and password — happens in a server action
  (lib/auth/login.ts) and produces nothing but a signed, five-minute
  challenge saying "this user's password checked out". No session exists
  until a one-time code has also been verified here, so a stolen password
  alone gets you a challenge token and nothing else.
*/
export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: {
        challenge: { label: "Challenge", type: "text" },
        code: { label: "Code", type: "text" },
      },
      async authorize(raw) {
        const challenge = typeof raw?.challenge === "string" ? raw.challenge : "";
        const code = typeof raw?.code === "string" ? raw.code.trim() : "";
        if (!challenge || !code) return null;

        const userId = readChallenge(challenge);
        if (!userId) return null;

        const user = await findUserById(userId);
        if (!user || !user.totpSecret) return null;

        const totpOk = await verifyTotp(code, user.totpSecret);

        if (!totpOk) {
          /*
            A recovery code is accepted only for an account whose
            authenticator has already been confirmed. During first
            enrolment the app itself has to prove it works, otherwise the
            codes printed on that same screen would let someone skip
            setting up 2FA altogether.
          */
          if (!user.totpConfirmedAt) return null;
          const recoveryOk = await spendRecoveryCode(user.id, code);
          if (!recoveryOk) return null;
        }

        if (totpOk && !user.totpConfirmedAt) {
          await db
            .update(users)
            .set({ totpConfirmedAt: new Date() })
            .where(eq(users.id, user.id));
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          clientId: user.clientId,
        };
      },
    }),
  ],
});
