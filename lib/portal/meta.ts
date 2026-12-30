import { createHash, timingSafeEqual } from "node:crypto";
import { encrypt, decrypt } from "@/lib/crypto";

/*
  Meta — a Facebook Page and the Instagram account attached to it.

  Read-only. The person who owns the Page grants access once through
  Facebook's own dialog, and what we keep is a long-lived Page token,
  encrypted, which reads that Page's own insights and nothing else.

  Nothing in here invents a number. A metric Meta does not return is left
  out of the result entirely rather than defaulted to zero, because zero
  reach and "Meta did not tell us" look identical on a page and only one of
  them is a fact.

  A caveat worth keeping in the file: this is written against the Graph API
  as documented and has never run against a real app, because Clickworks
  does not have one yet. The first connection is the test.
*/

const VERSION = "v25.0";
const GRAPH = `https://graph.facebook.com/${VERSION}`;
const DIALOG = `https://www.facebook.com/${VERSION}/dialog/oauth`;

/*
  The narrowest set that reads a Page and its Instagram account:
  - pages_show_list      which Pages this person manages
  - pages_read_engagement / read_insights   the Page's own numbers
  - instagram_basic / instagram_manage_insights   the same for Instagram
  - business_management   without it /me/accounts leaves out every Page that
    belongs to a Business Suite portfolio. Meta makes it broader than reading;
    we only use it to list the Pages.
  No publishing scopes. We are reading, not posting.
*/
const SCOPES = [
  "business_management",
  "pages_show_list",
  "pages_read_engagement",
  "read_insights",
  "instagram_basic",
  "instagram_manage_insights",
].join(",");

export function metaConfigured(): boolean {
  return Boolean(
    process.env.META_APP_ID &&
      process.env.META_APP_SECRET &&
      process.env.META_REDIRECT_URI,
  );
}

function requireConfig() {
  const appId = process.env.META_APP_ID;
  const appSecret = process.env.META_APP_SECRET;
  const redirectUri = process.env.META_REDIRECT_URI;
  if (!appId || !appSecret || !redirectUri) {
    throw new Error(
      "Meta is not configured. Set META_APP_ID, META_APP_SECRET and META_REDIRECT_URI.",
    );
  }
  return { appId, appSecret, redirectUri };
}

/* ---- the state parameter, signed so a reply cannot be forged ---- */

function stateKey(): Buffer {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is not set.");
  return createHash("sha256").update(`${secret}:meta-state`).digest();
}

function signState(body: string): string {
  return createHash("sha256")
    .update(Buffer.concat([stateKey(), Buffer.from(body)]))
    .digest("base64url");
}

export function encodeState(clientId: string): string {
  const body = `${clientId}.${Date.now() + 10 * 60 * 1000}`;
  return `${Buffer.from(body).toString("base64url")}.${signState(body)}`;
}

/** The client id the consent was started for, or null if tampered or stale. */
export function decodeState(state: string): string | null {
  const [encoded, signature] = state.split(".");
  if (!encoded || !signature) return null;

  const body = Buffer.from(encoded, "base64url").toString("utf8");
  const a = Buffer.from(signature);
  const b = Buffer.from(signState(body));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

  const [clientId, expiresAt] = body.split(".");
  if (!clientId || !expiresAt || Number(expiresAt) < Date.now()) return null;
  return clientId;
}

/* ---- the OAuth dance ---- */

export function consentUrl(portalClientId: string): string {
  const { appId, redirectUri } = requireConfig();
  const params = new URLSearchParams({
    client_id: appId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: SCOPES,
    state: encodeState(portalClientId),
  });
  return `${DIALOG}?${params.toString()}`;
}

async function graph<T>(path: string, params: Record<string, string>): Promise<T> {
  const url = new URL(`${GRAPH}${path}`);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }

  const response = await fetch(url, { cache: "no-store" });
  const body = (await response.json()) as
    | T
    | { error?: { message?: string; type?: string; code?: number } };

  if (!response.ok || (body as { error?: unknown }).error) {
    const error = (body as { error?: { message?: string } }).error;
    // Meta's own message, not the token, which is in the URL we just built.
    throw new Error(error?.message ?? `Meta refused the request (${response.status}).`);
  }
  return body as T;
}

/**
 * Trades the one-time code for a long-lived user token.
 *
 * Short-lived tokens last an hour, which is useless for a dashboard. The
 * second call exchanges it for one that lasts about sixty days — and the
 * Page tokens derived from it do not expire on a timer at all.
 */
export async function exchangeCode(code: string): Promise<string> {
  const { appId, appSecret, redirectUri } = requireConfig();

  const short = await graph<{ access_token: string }>("/oauth/access_token", {
    client_id: appId,
    client_secret: appSecret,
    redirect_uri: redirectUri,
    code,
  });

  const long = await graph<{ access_token: string }>("/oauth/access_token", {
    grant_type: "fb_exchange_token",
    client_id: appId,
    client_secret: appSecret,
    fb_exchange_token: short.access_token,
  });

  return long.access_token;
}

export type MetaPage = {
  id: string;
  name: string;
  /** The Page's own token, which is what gets stored. */
  accessToken: string;
  instagram?: { id: string; username: string };
};

/** The Pages this person manages, for picking one at connect time. */
export async function listPages(userToken: string): Promise<MetaPage[]> {
  const data = await graph<{
    data?: {
      id: string;
      name: string;
      access_token: string;
      instagram_business_account?: { id: string; username?: string };
    }[];
  }>("/me/accounts", {
    access_token: userToken,
    fields: "id,name,access_token,instagram_business_account{id,username}",
  });

  return (data.data ?? []).map((page) => ({
    id: page.id,
    name: page.name,
    accessToken: page.access_token,
    instagram: page.instagram_business_account
      ? {
          id: page.instagram_business_account.id,
          username: page.instagram_business_account.username ?? "",
        }
      : undefined,
  }));
}

export function encryptToken(token: string): string {
  return encrypt(token);
}

/* ---- the numbers ---- */

export type Score = {
  label: string;
  value: number;
  /** How it is read: a running total, or a sum over the window. */
  kind: "total" | "window";
};

export type MetaScores = {
  account: string;
  scores: Score[];
};

type InsightsResponse = {
  data?: {
    name: string;
    values?: { value?: number }[];
    total_value?: { value?: number };
  }[];
};

/*
  One metric per request. Meta retires metrics, and asking for a retired one
  fails the whole call — so each is asked for on its own and a refusal leaves
  that one number out instead of blanking the rest.
*/
async function insight(
  id: string,
  token: string,
  params: Record<string, string>,
): Promise<InsightsResponse> {
  try {
    return await graph<InsightsResponse>(`/${id}/insights`, {
      access_token: token,
      ...params,
    });
  } catch {
    return {};
  }
}

/** Sums a day-by-day insight series. Absent metrics return null, not zero. */
function sumSeries(data: InsightsResponse, name: string): number | null {
  const metric = data.data?.find((row) => row.name === name);
  if (!metric?.values?.length) return null;

  let total = 0;
  let seen = false;
  for (const point of metric.values) {
    if (typeof point.value === "number") {
      total += point.value;
      seen = true;
    }
  }
  return seen ? total : null;
}

/** The newest point of a rolling series, for counts of people. */
function latest(data: InsightsResponse, name: string): number | null {
  const value = data.data?.find((row) => row.name === name)?.values?.at(-1)?.value;
  return typeof value === "number" ? value : null;
}

/** Meta's own total for the window. */
function windowTotal(data: InsightsResponse, name: string): number | null {
  const value = data.data?.find((row) => row.name === name)?.total_value?.value;
  return typeof value === "number" ? value : null;
}

function window(days: number) {
  const until = Math.floor(Date.now() / 1000);
  return {
    since: String(until - days * 24 * 60 * 60),
    until: String(until),
  };
}

function collect(entries: [string, number | null][]): Score[] {
  return entries.flatMap(([label, value]) =>
    value === null ? [] : [{ label, value, kind: "window" as const }],
  );
}

export async function fetchPageScores(
  tokenEncrypted: string,
  pageId: string,
  days = 28,
): Promise<MetaScores> {
  const token = decrypt(tokenEncrypted);
  const daily = (metric: string) =>
    insight(pageId, token, { metric, period: "day", ...window(days) });

  const [profile, viewers, views, engagement, visits] = await Promise.all([
    graph<{ name?: string; followers_count?: number; fan_count?: number }>(
      `/${pageId}`,
      { access_token: token, fields: "name,followers_count,fan_count" },
    ),
    // People cannot be added up day by day, so this asks for Meta's rolling figure.
    insight(pageId, token, { metric: "page_total_media_view_unique", period: "days_28" }),
    daily("page_media_view"),
    daily("page_post_engagements"),
    daily("page_views_total"),
  ]);

  const scores: Score[] = [];
  const followers = profile.followers_count ?? profile.fan_count;
  if (typeof followers === "number") {
    scores.push({ label: "Followers", value: followers, kind: "total" });
  }
  scores.push(
    ...collect([
      ["Viewers", latest(viewers, "page_total_media_view_unique")],
      ["Views", sumSeries(views, "page_media_view")],
      ["Engagements", sumSeries(engagement, "page_post_engagements")],
      ["Page visits", sumSeries(visits, "page_views_total")],
    ]),
  );

  return { account: profile.name ?? "Facebook Page", scores };
}

export async function fetchInstagramScores(
  tokenEncrypted: string,
  instagramId: string,
  days = 28,
): Promise<MetaScores> {
  const token = decrypt(tokenEncrypted);
  const total = (metric: string) =>
    insight(instagramId, token, {
      metric,
      period: "day",
      metric_type: "total_value",
      ...window(days),
    });

  const [profile, reach, views] = await Promise.all([
    graph<{ username?: string; followers_count?: number }>(`/${instagramId}`, {
      access_token: token,
      fields: "username,followers_count",
    }),
    total("reach"),
    total("profile_views"),
  ]);

  const scores: Score[] = [];
  if (typeof profile.followers_count === "number") {
    scores.push({ label: "Followers", value: profile.followers_count, kind: "total" });
  }
  scores.push(
    ...collect([
      ["Reach", windowTotal(reach, "reach")],
      ["Profile views", windowTotal(views, "profile_views")],
    ]),
  );

  return {
    account: profile.username ? `@${profile.username}` : "Instagram",
    scores,
  };
}
