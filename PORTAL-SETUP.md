# Portal setup

Two signed-in areas live under `/portal`:

- **Team portal** (`/portal/employee`) — every client, their task list, their
  products, their search performance, their invoices and their meetings.
- **Client portal** (`/portal/client`) — that client's own performance,
  invoices and meetings, and a form to book half an hour with us.

Both are reached from the site footer and nowhere else. Both need a password
*and* a one-time code from an authenticator app.

---

## 1. A database — done

A Neon Postgres database is provisioned and connected:

| | |
| --- | --- |
| Name | `clickworks-portal` |
| Region | London (`lhr1` / `eu-west-2`) |
| Plan | Free — 0.5 GB storage, no card required |
| Connected to | `clickworks-website`, on production, preview and development |

Connecting it set `DATABASE_URL` and the other Postgres variables on the
project automatically. `DATABASE_URL` is the **pooled** host, which is what
the app should use; `DATABASE_URL_UNPOOLED` is the direct one, for
migrations and anything that needs a session to itself.

The tables are already created. To apply a later migration:

```bash
vercel env pull .env.local          # gets DATABASE_URL
npx drizzle-kit migrate
```

On a machine that cannot open a normal Postgres connection — a locked-down
build container, for instance — `npx tsx scripts/migrate-neon.ts` does the
same work over Neon's HTTPS endpoint instead.

## 2. Secrets

| Variable | What it is | Set? |
| --- | --- | --- |
| `DATABASE_URL` | Postgres connection string | Yes, by the Neon connection |
| `AUTH_SECRET` | Signs session cookies and the login challenge. `openssl rand -base64 32` | Yes |
| `PORTAL_ENCRYPTION_KEY` | Encrypts Google and Meta tokens at rest. `openssl rand -base64 32` | Yes |

`AUTH_URL` is deliberately not set: Auth.js works it out from the request on
Vercel, so nothing breaks when the domain moves onto this project.

Without `AUTH_SECRET` nobody can sign in at all — it is the first thing to
add. `PORTAL_ENCRYPTION_KEY` is only needed before connecting Search
Console, but setting both at once saves a second deployment.

Never commit these. On Vercel they go in Project → Settings → Environment
Variables; locally they go in `.env.local`, which git ignores.

Changing `AUTH_SECRET` signs everyone out and invalidates any half-finished
login. Changing `PORTAL_ENCRYPTION_KEY` makes stored Search Console tokens
unreadable, and each client has to be connected again.

## 3. Accounts

There is no sign-up page: accounts are created deliberately. The database
has no accounts in it yet, so the first one has to be made from a machine
that can reach Postgres:

```bash
vercel env pull .env.local
# A member of staff
npx tsx scripts/create-user.ts --email sam@getclickworks.com --name "Sam" --role employee

# A client company, then someone at it (--client takes the company's slug)
npx tsx scripts/create-user.ts --email jo@acme.co.uk --name "Jo" --role client --client acme
```

Client companies themselves are added in the team portal.

The script prints a temporary password once. Send it over something other
than email. The person changes it at `/portal/account`, which is also where
they reset two-factor if they lose their phone.

### Two-factor

The first time someone signs in, the portal shows a QR code and ten recovery
codes, and will not finish signing them in until a code from their
authenticator app has been accepted — so an account cannot end up half
protected. The recovery codes are shown once, hashed in the database like
passwords, and each works a single time.

## 4. Google Search Console (optional)

Without this, the performance panels say plainly that nothing is connected.
They never show a chart of zeroes.

1. In the Google Cloud console, create a project and enable the
   **Search Console API**.
2. Create an **OAuth client ID** of type *Web application*.
3. Add the redirect URI
   `https://www.getclickworks.com/api/portal/search-console/callback`
   (and `http://localhost:3000/...` for local work).
4. Set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` and `GOOGLE_REDIRECT_URI`.

Then, in the team portal, open a client → **Connect Search Console**, sign in
with a Google account that already has access to that client's property, and
pick the property. We ask for read-only access. The refresh token is
encrypted with `PORTAL_ENCRYPTION_KEY` before it is stored.

On the consent screen choose **External**, then press **Publish app**. Left in
*Testing*, Google expires the connection after seven days. Published but
unverified, it shows an "unverified app" warning you can click through.

## 5. Facebook and Instagram (optional)

Same shape as Search Console, and the same honesty: with nothing connected
the performance panels say so rather than showing zeros.

1. In the Meta developer console, create an app with the use case **Manage
   everything on your Page**.
2. Add the redirect URI
   `https://www.getclickworks.com/api/portal/meta/callback`.
3. Add these permissions: `business_management`, `pages_show_list`,
   `pages_read_engagement`, `read_insights`, `instagram_basic`,
   `instagram_manage_insights`. None of them can post. `business_management`
   is broader than reading; it is needed to list Pages held in Business Suite.
4. Set `META_APP_ID`, `META_APP_SECRET` and `META_REDIRECT_URI`.

Then, in the team portal, open a client → **Connections** → connect the
Page, or **Performance** → **Connect** for Clickworks' own Page. Signing in
with a Facebook account that manages the Page is enough; what gets stored is
the *Page* token, which reads that Page and nothing else, encrypted with
`PORTAL_ENCRYPTION_KEY`.

Instagram comes with the Page when a professional Instagram account is
attached to it — there is no second connection to make.

While the app is in development mode, Meta limits it to people with a role
on the app; submitting it for review removes that.

**Not yet verified.** The Meta code is written against the Graph API as
documented but has never run against a real app, because there isn't one
yet. The first connection is also the first test of it.

## 6. Clickworks' own numbers

The team dashboard and **Performance** show how `getclickworks.com` itself
is doing, from the same two connections. They hang off a row in the clients
table with `kind = 'house'`, created the first time the page is opened, so
every query, page and connect flow is the one clients already use. It never
appears in the client list or the client count.

## 7. Card payment (not switched on)

The client portal lists invoices and what is outstanding. Paying by card from
the portal needs a payment provider, which means a Stripe account connected
through the Vercel Marketplace (`vercel install stripe`) — that has to be done
from the Vercel account that owns this project. Until `STRIPE_SECRET_KEY`
exists the portal says so in plain words rather than showing a button that
does nothing.

## Local development

Either point `.env.local` at the Neon database with `vercel env pull`, or run
Postgres locally:

```bash
# Postgres on this machine
service postgresql start
psql -U postgres -c "create role clickworks login password 'devpassword'"
psql -U postgres -c "create database clickworks owner clickworks"

npx drizzle-kit migrate
npx tsx scripts/seed-portal.ts   # demo client, two demo accounts
npm run dev
```

The seed script refuses to run with `NODE_ENV=production`. Everything it
creates is invented, including the company name and the invoices.
