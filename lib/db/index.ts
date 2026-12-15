import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

/*
  One driver for both local Postgres and Neon.

  postgres.js over TCP works against Neon's pooled connection string as well
  as a local server, so development and production run the same code path.
  Neon's own HTTP driver would be marginally faster cold but would mean two
  drivers and two sets of behaviour to keep straight.

  The client is cached on globalThis because Next.js reloads modules on
  every request in development, and a fresh pool per reload exhausts the
  server's connection limit within a minute.
*/

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error(
    "DATABASE_URL is not set. The portal cannot start without a database — see PORTAL-SETUP.md.",
  );
}

const globalForDb = globalThis as unknown as {
  clickworksSql?: ReturnType<typeof postgres>;
};

const sql =
  globalForDb.clickworksSql ??
  postgres(connectionString, {
    // Serverless functions are short-lived; a big pool just holds
    // connections open that nothing is using.
    max: 5,
    idle_timeout: 20,
    /*
      DATABASE_URL points at Neon's pooled host, which is PgBouncer in
      transaction mode: a connection is handed to the next request as soon
      as a statement finishes, so a prepared statement made on one request
      is gone by the time the next one tries to use it. Turning preparation
      off is what makes a pooled connection string safe.
    */
    prepare: false,
  });

if (process.env.NODE_ENV !== "production") globalForDb.clickworksSql = sql;

export const db = drizzle(sql, { schema });
export { schema };
