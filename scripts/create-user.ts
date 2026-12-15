/*
  Creates a portal account. There is no sign-up page on purpose: accounts
  are made by us, for staff and for named people at a client.

  Staff:
    npx tsx scripts/create-user.ts --email sam@getclickworks.com --name "Sam" --role employee

  Client (the client company must already exist; --client takes its slug):
    npx tsx scripts/create-user.ts --email jo@acme.co.uk --name "Jo" --role client --client acme

  The password is generated and printed once. Two-factor is set up by the
  person themselves, on their first sign-in.
*/
import { randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "../lib/db";
import { clients, users } from "../lib/db/schema";
import { hashPassword } from "../lib/auth/password";

function arg(name: string): string | undefined {
  const index = process.argv.indexOf(`--${name}`);
  return index === -1 ? undefined : process.argv[index + 1];
}

async function main() {
  const email = arg("email")?.trim().toLowerCase();
  const name = arg("name")?.trim();
  const role = arg("role");
  const clientSlug = arg("client")?.trim();

  if (!email || !name || (role !== "employee" && role !== "client")) {
    throw new Error(
      "Usage: --email <address> --name <name> --role <employee|client> [--client <slug>]",
    );
  }

  let clientId: string | null = null;
  if (role === "client") {
    if (!clientSlug) throw new Error("A client account needs --client <slug>.");
    const [row] = await db
      .select({ id: clients.id })
      .from(clients)
      .where(eq(clients.slug, clientSlug))
      .limit(1);
    if (!row) throw new Error(`No client with slug "${clientSlug}".`);
    clientId = row.id;
  }

  // Twelve random bytes, base64url: 96 bits, which is past brute-forcing.
  const password = randomBytes(12).toString("base64url");

  await db.insert(users).values({
    email,
    name,
    passwordHash: await hashPassword(password),
    role,
    clientId,
  });

  console.log(`Created ${role} account for ${email}`);
  console.log(`Temporary password: ${password}`);
  console.log("Send it over something other than email, and tell them to");
  console.log("change it at /portal/account once they are in.");
  process.exit(0);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
