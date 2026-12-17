# ClickWorks OS — architecture and build plan

One view of a client's business: leads, bookings, follow-ups, invoices and
reviews in one place, with automations and an AI assistant on top.

This document is the plan. Nothing in it is built yet.

---

## 1. The recommendation that changes everything else

**Build it in this repository, as a second surface alongside the portal — not
as a greenfield app.**

The portal at `/portal` already has, working and deployed:

| Already built | Where |
| --- | --- |
| Auth with password + TOTP two-factor, recovery codes | `auth.ts`, `lib/auth/` |
| Role and tenant enforcement in every page and server action | `lib/auth/guards.ts` |
| Neon Postgres (London) + Drizzle, migrations, pooled connection | `lib/db/` |
| A `clients` table that is already the tenant boundary | `lib/db/schema.ts` |
| Invoices, bookings, tasks, products — tables and UI | same |
| Encrypted-at-rest third-party tokens (Google, Meta) | `lib/crypto.ts` |
| The brand shell: rail, wordmark, Retroica, pill buttons, electric blue | `components/portal/` |
| Vercel pipeline, env vars, deploys on push | — |

That is a large part of Phase 1's foundation standing up already. Starting
again would mean rebuilding auth and multi-tenancy — the two things most
expensive to get wrong — for no gain.

**What changes:** the portal is what a client sees *about Clickworks*. OS is
what a client uses *to run their own business*. Same tenant, same login,
different surface. OS lives at `/os`, reads the same `clients` row as its
tenant, and adds its own tables.

**Per-client deployment** then becomes a tenant subdomain
(`acme.clickworks-os.com`) on one deployment, not a fork per client. One
codebase to patch when something breaks.

---

## 2. Stack

| Choice | Why |
| --- | --- |
| **Next.js 15, App Router, TypeScript** | Already here. Server components keep client data server-side by default, which matters when the whole app is client data. |
| **Vercel** | Already here. Functions for the automation runners, Schedules for the timed ones. |
| **Neon Postgres + Drizzle** | Already here, in London. Relational is right: leads → bookings → invoices → reviews are joins, not documents. Drizzle's typed schema is what caught the pipeline-count bug earlier. |
| **Auth.js v5, JWT sessions** | Already here, with 2FA. Add an `owner` role beside `employee` and `client`. |
| **Vercel Schedules** | Reminders, chasing, cold-lead sweeps, the weekly report. Replaces a cron server. |
| **Vercel Queues** | Automation runs as queued jobs, so a failing send retries without blocking the request. |
| **Claude (Anthropic API)** | The assistant and the drafting. Tool-use over the tenant's own data rather than a vector database — the data set per client is small enough to query directly, which is both cheaper and auditable. |
| **Tailwind v4 + the existing tokens** | Brand already encoded: black/white, `--color-accent` electric blue, pill radii, Retroica headings. |

**Deliberately not yet:** no vector store (premature — SQL over one business's
records is enough), no separate backend (Vercel functions are the backend), no
workflow engine (the automation set is fixed and small; a table of triggers
with a typed runner is simpler to reason about and to log).

---

## 3. External services

Costs are **indicative and must be checked before you commit** — I could not
reach these vendors' pricing pages from this environment, and prices move.

| Service | For | Indicative cost | Phase 1 |
| --- | --- | --- | --- |
| **Anthropic API** | Assistant, drafting, summarising | Per token; a small business's daily volume is pennies | **Real** — the assistant is the demo |
| **WhatsApp Cloud API** (Meta) | Instant follow-up, reminders | Per-conversation pricing; a business-initiated template conversation costs a few pence in the UK | **Mocked** — needs a verified business and template approval, days of lead time |
| **Twilio** or **MessageBird** | SMS, missed-call text-back | Per message, low pence | **Mocked** |
| **Resend** | Email | Free tier, then ~$20/mo | **Real** — already connected on this project |
| **Google Calendar API** | Two-way booking sync | Free | **Mocked** — OS owns its own calendar in Phase 1 |
| **Stripe** | Invoice payment links | ~1.5% + 20p UK cards | **Mocked** |
| **Google Business Profile API** | Review requests and monitoring | Free | **Mocked** |

**The mock layer is the point, not a shortcut.** Every channel goes through one
`send()` interface. In mock mode it writes a fully-formed message to an
**Outbox** table and shows it in the UI exactly as it would have gone out. The
demo therefore shows the real copy, the real timing and the real logs — only
the final hop is simulated. Switching a channel to live is one environment
variable and one adapter, with no change to the automations.

---

## 4. Phases

### Phase 1 — the demo (what I build next)
Everything in your list, with messaging mocked and the AI real. Seeded with a
clearly-labelled demo garage business and a one-click scenario that plays
lead → instant reply → booking → reminder → job done → review → invoice paid.
**Deliverable: something you can show on a call.**

### Phase 2 — the first real client
Swap WhatsApp, SMS and calendar to live adapters. Onboarding flow, import
their existing contacts, their templates and opening hours, their branding.
Per-tenant data isolation tested adversarially before anyone's customers are
in it.

### Phase 3 — the product
Tenant subdomains, self-serve onboarding, billing, an agency view across every
tenant, and the automation set made configurable per tenant rather than fixed.

---

## 5. Rules that are build constraints, not aspirations

- **Nothing sends without a human.** Every outbound message is created as a
  draft in the Outbox. An automation marks it ready; a person releases it. The
  "approve and send" step is in the data model, not just the UI.
- **Every automation run and AI action is a row** — trigger, input, output,
  who approved, when, and what it would have sent. Reversible where the action
  is reversible, and marked where it is not.
- **Demo data is flagged in the database**, not just in the copy. A tenant is
  `is_demo`, and the UI says so on every screen that shows its numbers.
- **UK English, £, `Europe/London`.** Money in pence as integers, timestamps
  with time zone — both already true in the existing schema.
- **No metric is invented.** The dashboard shows what the data says or says it
  has nothing, exactly as the portal's performance panels already do.

---

## 6. What I need from you

1. **Same repo or new?** My recommendation is same repo, `/os` route, shared
   auth and database. A new repo means rebuilding auth and tenancy.
2. **Anthropic API key** — the assistant is the thing that makes the demo land,
   and it is the one service I would not mock. Add it in Vercel as
   `ANTHROPIC_API_KEY`; do not paste it into chat.
3. **Name** — "ClickWorks OS" throughout unless you say otherwise.

Everything else I will choose and keep moving.
