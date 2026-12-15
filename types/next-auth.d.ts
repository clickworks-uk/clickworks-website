import type { DefaultSession } from "next-auth";

export type PortalRole = "employee" | "client";

declare module "next-auth" {
  interface User {
    role: PortalRole;
    clientId: string | null;
  }

  interface Session {
    user: {
      id: string;
      role: PortalRole;
      clientId: string | null;
    } & DefaultSession["user"];
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    role: PortalRole;
    clientId: string | null;
  }
}
