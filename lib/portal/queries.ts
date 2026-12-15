import { and, asc, count, desc, eq, gte, ne, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  bookings,
  clients,
  invoices,
  metaAccounts,
  products,
  searchConsoleSites,
  tasks,
  users,
} from "@/lib/db/schema";

/*
  Every read in here takes a client id and filters on it. None of these
  functions decide who is allowed to ask — that is lib/auth/guards.ts, and
  the caller must have gone through it first.
*/

export async function listClientsWithCounts() {
  /*
    db.$count rather than a hand-written subquery. A raw `sql` template
    renders a column with no table prefix, so `tasks.client_id = clients.id`
    came out as `"client_id" = "id"` — inside the subquery both of those
    resolve to tasks, the condition is never true, and every count showed
    zero. $count qualifies them properly.
  */
  return db
    .select({
      id: clients.id,
      name: clients.name,
      slug: clients.slug,
      openTasks: db.$count(
        tasks,
        and(eq(tasks.clientId, clients.id), ne(tasks.status, "done")),
      ),
      activeProducts: db.$count(
        products,
        and(eq(products.clientId, clients.id), eq(products.status, "active")),
      ),
      unpaidInvoices: db.$count(
        invoices,
        and(eq(invoices.clientId, clients.id), eq(invoices.status, "sent")),
      ),
    })
    .from(clients)
    .where(eq(clients.kind, "client"))
    .orderBy(asc(clients.name));
}

/*
  Clickworks' own row. Its connected accounts are read exactly like a
  client's, which is why it lives in the same table — but it is created on
  first use rather than seeded, so a fresh database has no stray company in
  it until someone actually opens the performance page.
*/
export async function getHouseClient() {
  const [existing] = await db
    .select()
    .from(clients)
    .where(eq(clients.kind, "house"))
    .limit(1);
  if (existing) return existing;

  const [created] = await db
    .insert(clients)
    .values({ name: "Clickworks", slug: "clickworks", kind: "house" })
    .onConflictDoUpdate({ target: clients.slug, set: { kind: "house" } })
    .returning();
  return created;
}

export async function getClient(clientId: string) {
  const [row] = await db
    .select()
    .from(clients)
    .where(eq(clients.id, clientId))
    .limit(1);
  return row ?? null;
}

export async function listTasks(clientId: string) {
  return db
    .select({
      id: tasks.id,
      title: tasks.title,
      detail: tasks.detail,
      status: tasks.status,
      dueOn: tasks.dueOn,
      assigneeName: users.name,
    })
    .from(tasks)
    .leftJoin(users, eq(tasks.assigneeId, users.id))
    .where(eq(tasks.clientId, clientId))
    .orderBy(asc(tasks.status), asc(tasks.dueOn), desc(tasks.createdAt));
}

export async function listProducts(clientId: string) {
  return db
    .select()
    .from(products)
    .where(eq(products.clientId, clientId))
    .orderBy(asc(products.name));
}

export async function listInvoices(clientId: string) {
  return db
    .select()
    .from(invoices)
    .where(and(eq(invoices.clientId, clientId), ne(invoices.status, "draft")))
    .orderBy(desc(invoices.issuedOn), desc(invoices.createdAt));
}

export async function getInvoice(invoiceId: string) {
  const [row] = await db
    .select()
    .from(invoices)
    .where(eq(invoices.id, invoiceId))
    .limit(1);
  return row ?? null;
}

export async function listBookings(clientId: string) {
  return db
    .select()
    .from(bookings)
    .where(
      and(
        eq(bookings.clientId, clientId),
        ne(bookings.status, "cancelled"),
        gte(bookings.startsAt, new Date(Date.now() - 24 * 60 * 60 * 1000)),
      ),
    )
    .orderBy(asc(bookings.startsAt));
}

export async function getSearchConsoleSite(clientId: string) {
  const [row] = await db
    .select()
    .from(searchConsoleSites)
    .where(eq(searchConsoleSites.clientId, clientId))
    .limit(1);
  return row ?? null;
}

export async function countStaff(): Promise<number> {
  const [row] = await db
    .select({ value: count() })
    .from(users)
    .where(eq(users.role, "employee"));
  return row?.value ?? 0;
}

/* ---- team-wide views, for the pages that cut across every client ---- */

export async function listAllTasks() {
  return db
    .select({
      id: tasks.id,
      title: tasks.title,
      status: tasks.status,
      dueOn: tasks.dueOn,
      clientId: tasks.clientId,
      clientName: clients.name,
      assigneeName: users.name,
    })
    .from(tasks)
    .innerJoin(clients, eq(tasks.clientId, clients.id))
    .leftJoin(users, eq(tasks.assigneeId, users.id))
    .orderBy(asc(tasks.status), asc(tasks.dueOn), desc(tasks.createdAt));
}

export async function listAllInvoices() {
  return db
    .select({
      id: invoices.id,
      reference: invoices.reference,
      description: invoices.description,
      amountPence: invoices.amountPence,
      currency: invoices.currency,
      status: invoices.status,
      issuedOn: invoices.issuedOn,
      dueOn: invoices.dueOn,
      clientId: invoices.clientId,
      clientName: clients.name,
    })
    .from(invoices)
    .innerJoin(clients, eq(invoices.clientId, clients.id))
    .where(ne(invoices.status, "draft"))
    .orderBy(desc(invoices.issuedOn), desc(invoices.createdAt));
}

export async function listAllBookings() {
  return db
    .select({
      id: bookings.id,
      subject: bookings.subject,
      notes: bookings.notes,
      startsAt: bookings.startsAt,
      status: bookings.status,
      clientId: bookings.clientId,
      clientName: clients.name,
    })
    .from(bookings)
    .innerJoin(clients, eq(bookings.clientId, clients.id))
    .where(
      and(
        ne(bookings.status, "cancelled"),
        gte(bookings.startsAt, new Date(Date.now() - 24 * 60 * 60 * 1000)),
      ),
    )
    .orderBy(asc(bookings.startsAt));
}

/** The numbers on the team dashboard. One round trip, not four. */
export async function teamTotals() {
  const [row] = await db
    .select({
      // Clickworks' own house row is not a client and must not be counted.
      clients: sql<number>`(
        select count(*) from ${clients} where ${clients.kind} = 'client'
      )`.mapWith(Number),
      openTasks: sql<number>`(
        select count(*) from ${tasks} where ${tasks.status} <> 'done'
      )`.mapWith(Number),
      overdueTasks: sql<number>`(
        select count(*) from ${tasks}
        where ${tasks.status} <> 'done' and ${tasks.dueOn} < now()
      )`.mapWith(Number),
      unpaidInvoices: sql<number>`(
        select count(*) from ${invoices} where ${invoices.status} = 'sent'
      )`.mapWith(Number),
      unpaidPence: sql<number>`(
        select coalesce(sum(${invoices.amountPence}), 0) from ${invoices}
        where ${invoices.status} = 'sent'
      )`.mapWith(Number),
      upcomingMeetings: sql<number>`(
        select count(*) from ${bookings}
        where ${bookings.status} <> 'cancelled' and ${bookings.startsAt} >= now()
      )`.mapWith(Number),
    })
    .from(clients)
    .limit(1);

  return (
    row ?? {
      clients: 0,
      openTasks: 0,
      overdueTasks: 0,
      unpaidInvoices: 0,
      unpaidPence: 0,
      upcomingMeetings: 0,
    }
  );
}

/** The Meta accounts connected for a client, Facebook Page first. */
export async function listMetaAccounts(clientId: string) {
  return db
    .select()
    .from(metaAccounts)
    .where(eq(metaAccounts.clientId, clientId))
    .orderBy(asc(metaAccounts.kind));
}
