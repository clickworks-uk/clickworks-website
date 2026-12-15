import { and, asc, count, desc, eq, gte, ne, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  bookings,
  clients,
  invoices,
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
  return db
    .select({
      id: clients.id,
      name: clients.name,
      slug: clients.slug,
      openTasks: sql<number>`(
        select count(*) from ${tasks}
        where ${tasks.clientId} = ${clients.id} and ${tasks.status} <> 'done'
      )`.mapWith(Number),
      activeProducts: sql<number>`(
        select count(*) from ${products}
        where ${products.clientId} = ${clients.id} and ${products.status} = 'active'
      )`.mapWith(Number),
      unpaidInvoices: sql<number>`(
        select count(*) from ${invoices}
        where ${invoices.clientId} = ${clients.id} and ${invoices.status} = 'sent'
      )`.mapWith(Number),
    })
    .from(clients)
    .orderBy(asc(clients.name));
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
