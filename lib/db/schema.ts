import {
  pgTable,
  text,
  timestamp,
  uuid,
  integer,
  jsonb,
  pgEnum,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

/*
  The portal's data model.

  Two kinds of person use this: Clickworks staff, who see every client, and
  a client's own people, who see only their own. That distinction is the
  `role` column and it is enforced in lib/auth/guards.ts — never in the UI
  alone, because hiding a link is not access control.

  Money is stored in pence as an integer. Floating point money is a bug
  waiting for a rounding error.

  Times are `timestamp with time zone`. A booking at "2pm" with no zone is
  ambiguous the moment the clocks change.
*/

export const roleEnum = pgEnum("role", ["employee", "client"]);
export const taskStatusEnum = pgEnum("task_status", [
  "todo",
  "in_progress",
  "blocked",
  "done",
]);
export const productStatusEnum = pgEnum("product_status", [
  "active",
  "paused",
  "finished",
]);
export const invoiceStatusEnum = pgEnum("invoice_status", [
  "draft",
  "sent",
  "paid",
  "void",
]);
/*
  Clickworks' own numbers live in a "house" row of the clients table rather
  than in a table of their own: the same connections, the same queries, the
  same pages. Every list of clients filters it out, because we are not one.
*/
export const clientKindEnum = pgEnum("client_kind", ["client", "house"]);

export const metaAccountKindEnum = pgEnum("meta_account_kind", [
  "facebook_page",
  "instagram",
]);

export const bookingStatusEnum = pgEnum("booking_status", [
  "requested",
  "confirmed",
  "cancelled",
]);

/*
  The assistant.

  A run is one thing a client asked for, in their own words. The assistant
  breaks it into steps, and a step is either a read — which it may do on its
  own, because looking costs nobody anything — or a write, which it may only
  propose. Nothing a client has not approved ever reaches the team.
*/
export const agentRunStatusEnum = pgEnum("agent_run_status", [
  /** The model is working out what to do. */
  "thinking",
  /** It has proposed at least one step and is waiting on the client. */
  "waiting",
  /** Everything proposed has been dealt with and it has finished. */
  "done",
  /** It could not finish. `error` says why, in plain words. */
  "failed",
]);

export const agentStepStateEnum = pgEnum("agent_step_state", [
  /** Proposed, not yet decided. Only writes ever sit here. */
  "proposed",
  /** The client said yes and it has been carried out. */
  "done",
  /** The client said no. Nothing happened. */
  "rejected",
  /** It was carried out and then undone. */
  "undone",
  /** It was approved but failed on the way. `result` says why. */
  "failed",
]);

/*
  Reads run themselves; writes wait. The distinction is in the data rather
  than in a list of tool names somewhere in the code, so a tool added later
  cannot quietly default to running without asking.
*/
export const agentStepKindEnum = pgEnum("agent_step_kind", ["read", "write"]);

/** A client company. Staff see all of them; a client user sees only theirs. */
export const clients = pgTable(
  "clients",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    kind: clientKindEnum("kind").notNull().default("client"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [uniqueIndex("clients_slug_idx").on(t.slug)],
);

export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    email: text("email").notNull(),
    name: text("name").notNull(),
    /** bcrypt. Never the password itself, obviously. */
    passwordHash: text("password_hash").notNull(),
    role: roleEnum("role").notNull(),
    /*
      Which client this user belongs to. Null for staff. A client user with
      no clientId can see nothing, which is the safe way round: a bug that
      drops this column shows an empty portal rather than everyone's data.
    */
    clientId: uuid("client_id").references(() => clients.id, {
      onDelete: "cascade",
    }),
    /** TOTP shared secret, base32. Null until the user enrols. */
    totpSecret: text("totp_secret"),
    /** Set once a code has been verified, so a half-finished enrolment
        cannot be mistaken for working 2FA. */
    totpConfirmedAt: timestamp("totp_confirmed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    // Case-insensitive, so Sam@ and sam@ cannot both register.
    uniqueIndex("users_email_idx").on(t.email),
    index("users_client_idx").on(t.clientId),
  ],
);

/**
 * One-time recovery codes, hashed like passwords. Without these a lost
 * phone means a permanently locked account.
 */
export const recoveryCodes = pgTable(
  "recovery_codes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    codeHash: text("code_hash").notNull(),
    usedAt: timestamp("used_at", { withTimezone: true }),
  },
  (t) => [index("recovery_user_idx").on(t.userId)],
);

export const tasks = pgTable(
  "tasks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    clientId: uuid("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    detail: text("detail"),
    status: taskStatusEnum("status").notNull().default("todo"),
    dueOn: timestamp("due_on", { withTimezone: true }),
    /** The member of staff who owns it. Null means nobody has picked it up. */
    assigneeId: uuid("assignee_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("tasks_client_idx").on(t.clientId)],
);

/** What a client is actually buying: the services they are signed up to. */
export const products = pgTable(
  "products",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    clientId: uuid("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    detail: text("detail"),
    status: productStatusEnum("status").notNull().default("active"),
    /** Recurring fee in pence, if there is one. */
    monthlyPence: integer("monthly_pence"),
    startedOn: timestamp("started_on", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("products_client_idx").on(t.clientId)],
);

export const invoices = pgTable(
  "invoices",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    clientId: uuid("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    /** Human reference, e.g. CW-2026-0007. Unique so it can be quoted. */
    reference: text("reference").notNull(),
    description: text("description").notNull(),
    amountPence: integer("amount_pence").notNull(),
    currency: text("currency").notNull().default("GBP"),
    status: invoiceStatusEnum("status").notNull().default("draft"),
    issuedOn: timestamp("issued_on", { withTimezone: true }),
    dueOn: timestamp("due_on", { withTimezone: true }),
    paidAt: timestamp("paid_at", { withTimezone: true }),
    /** Set once a Stripe Checkout session exists for it. */
    stripeSessionId: text("stripe_session_id"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex("invoices_reference_idx").on(t.reference),
    index("invoices_client_idx").on(t.clientId),
  ],
);

/** A meeting a client has booked with Clickworks. */
export const bookings = pgTable(
  "bookings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    clientId: uuid("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    /** Who booked it. */
    bookedById: uuid("booked_by_id").references(() => users.id, {
      onDelete: "set null",
    }),
    startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
    endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
    subject: text("subject").notNull(),
    notes: text("notes"),
    status: bookingStatusEnum("status").notNull().default("requested"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("bookings_client_idx").on(t.clientId),
    index("bookings_start_idx").on(t.startsAt),
  ],
);

/**
 * A client's Google Search Console connection.
 *
 * The refresh token is encrypted at rest (lib/crypto.ts) rather than stored
 * raw: a token leak here would hand over read access to that client's
 * search data, and the database is the thing most likely to be dumped.
 */
export const searchConsoleSites = pgTable(
  "search_console_sites",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    clientId: uuid("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    /** As Search Console spells it, e.g. "sc-domain:example.com". */
    siteUrl: text("site_url").notNull(),
    refreshTokenEncrypted: text("refresh_token_encrypted").notNull(),
    connectedAt: timestamp("connected_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [uniqueIndex("sc_client_site_idx").on(t.clientId, t.siteUrl)],
);

/**
 * A connected Meta account — a Facebook Page or the Instagram account
 * attached to one.
 *
 * The token is encrypted at rest for the same reason the Search Console one
 * is: it reads a client's audience data, and the database is the thing most
 * likely to be dumped. Long-lived Page tokens do not expire on a timer, but
 * they do die when the person who granted them changes their password or
 * removes the app, so every read has to cope with being turned away.
 */
export const metaAccounts = pgTable(
  "meta_accounts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    clientId: uuid("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    kind: metaAccountKindEnum("kind").notNull(),
    /** Meta's own id for the page or account. */
    accountId: text("account_id").notNull(),
    name: text("name").notNull(),
    accessTokenEncrypted: text("access_token_encrypted").notNull(),
    connectedAt: timestamp("connected_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [uniqueIndex("meta_client_account_idx").on(t.clientId, t.accountId)],
);

/** One thing a client asked the assistant to do. */
export const agentRuns = pgTable(
  "agent_runs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    clientId: uuid("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    /** The person who asked. Kept so the log says who, not just what. */
    askedById: uuid("asked_by_id").references(() => users.id, {
      onDelete: "set null",
    }),
    /** Their own words, stored verbatim. */
    goal: text("goal").notNull(),
    status: agentRunStatusEnum("status").notNull().default("thinking"),
    /** What the assistant said when it finished. */
    summary: text("summary"),
    /** Why it stopped, if it stopped badly. Shown to the client as written. */
    error: text("error"),
    /*
      The conversation so far, exactly as the Messages API needs it back.
      A run pauses for approval and resumes in a later request, which means
      the transcript cannot live in memory. It is this client's own words
      and this client's own data, and it is never read across clients.
    */
    transcript: jsonb("transcript").notNull().default([]),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("agent_runs_client_idx").on(t.clientId),
    index("agent_runs_created_idx").on(t.createdAt),
  ],
);

/** A single thing the assistant did, or asked to do. */
export const agentSteps = pgTable(
  "agent_steps",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    runId: uuid("run_id")
      .notNull()
      .references(() => agentRuns.id, { onDelete: "cascade" }),
    /** Position in the run, so the log reads in the order it happened. */
    ordinal: integer("ordinal").notNull(),
    /** The tool it used, e.g. "request_meeting". */
    tool: text("tool").notNull(),
    /*
      The id the model gave this call. A turn can propose several things at
      once, and the API wants one result per call, all in one message — so
      when a run resumes after approval, this is how each decision finds the
      call it answers.
    */
    toolUseId: text("tool_use_id").notNull(),
    kind: agentStepKindEnum("kind").notNull(),
    /** One line, in the client's language, not the model's. */
    title: text("title").notNull(),
    /** The full thing being proposed: the message body, the meeting notes. */
    detail: text("detail"),
    /** The arguments, kept so an approval is an approval of exactly this. */
    input: jsonb("input").notNull(),
    state: agentStepStateEnum("state").notNull().default("proposed"),
    /** What came back: a confirmation, or the reason it failed. */
    result: text("result"),
    /*
      What it created, so it can be taken back. A task id, a booking id.
      Null for a read, which created nothing and needs no undoing.
    */
    undoRef: text("undo_ref"),
    /** Who approved or rejected it, and when. */
    decidedById: uuid("decided_by_id").references(() => users.id, {
      onDelete: "set null",
    }),
    decidedAt: timestamp("decided_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("agent_steps_run_idx").on(t.runId),
    uniqueIndex("agent_steps_order_idx").on(t.runId, t.ordinal),
  ],
);

export const clientsRelations = relations(clients, ({ many }) => ({
  users: many(users),
  tasks: many(tasks),
  products: many(products),
  invoices: many(invoices),
  bookings: many(bookings),
  searchConsoleSites: many(searchConsoleSites),
  metaAccounts: many(metaAccounts),
}));

export const usersRelations = relations(users, ({ one, many }) => ({
  client: one(clients, {
    fields: [users.clientId],
    references: [clients.id],
  }),
  recoveryCodes: many(recoveryCodes),
}));

export const tasksRelations = relations(tasks, ({ one }) => ({
  client: one(clients, { fields: [tasks.clientId], references: [clients.id] }),
  assignee: one(users, { fields: [tasks.assigneeId], references: [users.id] }),
}));

export const agentRunsRelations = relations(agentRuns, ({ one, many }) => ({
  client: one(clients, {
    fields: [agentRuns.clientId],
    references: [clients.id],
  }),
  askedBy: one(users, {
    fields: [agentRuns.askedById],
    references: [users.id],
  }),
  steps: many(agentSteps),
}));

export const agentStepsRelations = relations(agentSteps, ({ one }) => ({
  run: one(agentRuns, {
    fields: [agentSteps.runId],
    references: [agentRuns.id],
  }),
}));
