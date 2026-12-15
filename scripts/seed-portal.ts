/*
  Seeds a development database so the portal can be clicked through.

  Everything in here is made up, including the company names, and it is
  meant for a local or staging database only. Run it against production and
  you will have fictional invoices in a real portal.

  Usage: npx tsx scripts/seed-portal.ts
*/
import { eq } from "drizzle-orm";
import { db } from "../lib/db";
import {
  clients,
  users,
  tasks,
  products,
  invoices,
  bookings,
} from "../lib/db/schema";
import { hashPassword } from "../lib/auth/password";

const DEMO_PASSWORD = "portal-demo-password";

async function main() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Refusing to seed demo data into a production database.");
  }

  const [client] = await db
    .insert(clients)
    .values({ name: "Demo Client Ltd", slug: "demo-client" })
    .onConflictDoUpdate({
      target: clients.slug,
      set: { name: "Demo Client Ltd" },
    })
    .returning();

  const passwordHash = await hashPassword(DEMO_PASSWORD);

  await db
    .insert(users)
    .values([
      {
        email: "staff@getclickworks.com",
        name: "Clickworks Staff",
        passwordHash,
        role: "employee",
      },
      {
        email: "client@democlient.co.uk",
        name: "Demo Client",
        passwordHash,
        role: "client",
        clientId: client.id,
      },
    ])
    .onConflictDoUpdate({ target: users.email, set: { passwordHash } });

  await db.delete(tasks).where(eq(tasks.clientId, client.id));
  await db.insert(tasks).values([
    { clientId: client.id, title: "Draft December social calendar", status: "in_progress" },
    { clientId: client.id, title: "Fix Core Web Vitals on product pages", status: "todo" },
    { clientId: client.id, title: "Set up conversion tracking", status: "done" },
  ]);

  await db.delete(products).where(eq(products.clientId, client.id));
  await db.insert(products).values([
    { clientId: client.id, name: "Search Engine Optimisation", status: "active", monthlyPence: 95000 },
    { clientId: client.id, name: "Social Media", status: "active", monthlyPence: 65000 },
  ]);

  await db.delete(invoices).where(eq(invoices.clientId, client.id));
  await db.insert(invoices).values([
    {
      clientId: client.id,
      reference: "CW-DEMO-0001",
      description: "Retainer — November",
      amountPence: 160000,
      status: "paid",
      issuedOn: new Date("2026-11-01"),
      dueOn: new Date("2026-11-15"),
      paidAt: new Date("2026-11-12"),
    },
    {
      clientId: client.id,
      reference: "CW-DEMO-0002",
      description: "Retainer — December",
      amountPence: 160000,
      status: "sent",
      issuedOn: new Date("2026-12-01"),
      dueOn: new Date("2026-12-15"),
    },
  ]);

  await db.delete(bookings).where(eq(bookings.clientId, client.id));
  await db.insert(bookings).values({
    clientId: client.id,
    startsAt: new Date("2027-01-08T10:00:00Z"),
    endsAt: new Date("2027-01-08T10:30:00Z"),
    subject: "January planning call",
    status: "confirmed",
  });

  console.log("Seeded. Sign in with:");
  console.log(`  staff@getclickworks.com / ${DEMO_PASSWORD}  (team)`);
  console.log(`  client@democlient.co.uk / ${DEMO_PASSWORD}  (client)`);
  process.exit(0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
