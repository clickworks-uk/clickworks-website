import { createHash, timingSafeEqual } from "node:crypto";
import { encrypt, decrypt } from "@/lib/crypto";

/*
  Google Search Console, read-only.

  Clickworks does not hold a client's Google password: the client (or
  whoever owns their Search Console property) grants read access once
  through Google's own consent screen, and we keep the refresh token that
  comes back — encrypted, because a database dump that included it would
  hand over that access.

  Nothing in here invents numbers. If a client has no connected property,
  the portal says so rather than drawing an empty chart that looks like
  zero traffic.
*/

const SCOPE = "https://www.googleapis.com/auth/webmasters.readonly";
const AUTH_ENDPOINT = "https://accounts.google.com/o/oauth2/v2/auth";
const TOKEN_ENDPOINT = "https://oauth2.googleapis.com/token";
const API_BASE = "https://searchconsole.googleapis.com/webmasters/v3";

export function searchConsoleConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID &&
      process.env.GOOGLE_CLIENT_SECRET &&
      process.env.GOOGLE_REDIRECT_URI,
  );
}

function requireConfig() {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const redirectUri = process.env.GOOGLE_REDIRECT_URI;
  if (!clientId || !clientSecret || !redirectUri) {
    throw new Error(
      "Google Search Console is not configured. Set GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET and GOOGLE_REDIRECT_URI.",
    );
  }
  return { clientId, clientSecret, redirectUri };
}

/* ---- the state parameter, signed so a reply cannot be forged ---- */

function stateKey(): Buffer {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is not set.");
  return createHash("sha256").update(`${secret}:search-console-state`).digest();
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
  const { clientId, redirectUri } = requireConfig();
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: SCOPE,
    // Offline plus an explicit prompt is what makes Google return a refresh
    // token; without it a second consent returns none and the connection
    // silently lasts an hour.
    access_type: "offline",
    prompt: "consent",
    include_granted_scopes: "true",
    state: encodeState(portalClientId),
  });
  return `${AUTH_ENDPOINT}?${params.toString()}`;
}

/** Trades the one-time code for a refresh token, encrypted ready for storage. */
export async function exchangeCode(code: string): Promise<string> {
  const { clientId, clientSecret, redirectUri } = requireConfig();
  const response = await fetch(TOKEN_ENDPOINT, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
    }),
  });

  if (!response.ok) {
    throw new Error(`Google refused the code exchange (${response.status}).`);
  }

  const data = (await response.json()) as { refresh_token?: string };
  if (!data.refresh_token) {
    throw new Error(
      "Google returned no refresh token. Revoke the app's access in the Google account and connect again.",
    );
  }
  return encrypt(data.refresh_token);
}

async function accessToken(refreshTokenEncrypted: string): Promise<string> {
  const { clientId, clientSecret } = requireConfig();
  const response = await fetch(TOKEN_ENDPOINT, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      refresh_token: decrypt(refreshTokenEncrypted),
      client_id: clientId,
      client_secret: clientSecret,
      grant_type: "refresh_token",
    }),
  });

  if (!response.ok) {
    throw new Error(`Google refused the refresh token (${response.status}).`);
  }

  const data = (await response.json()) as { access_token?: string };
  if (!data.access_token) throw new Error("Google returned no access token.");
  return data.access_token;
}

/* ---- the one query the portal actually makes ---- */

export type PerformanceRow = {
  key: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
};

export type Performance = {
  totals: Omit<PerformanceRow, "key">;
  byDate: PerformanceRow[];
  topQueries: PerformanceRow[];
  topPages: PerformanceRow[];
};

type ApiRow = {
  keys?: string[];
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
};

/** The properties this Google account can read, for picking one at connect time. */
export async function listProperties(
  refreshTokenEncrypted: string,
): Promise<string[]> {
  const token = await accessToken(refreshTokenEncrypted);
  const response = await fetch(`${API_BASE}/sites`, {
    headers: { authorization: `Bearer ${token}` },
  });
  if (!response.ok) {
    throw new Error(`Search Console refused the request (${response.status}).`);
  }
  const data = (await response.json()) as {
    siteEntry?: { siteUrl: string; permissionLevel: string }[];
  };
  return (data.siteEntry ?? [])
    .filter((entry) => entry.permissionLevel !== "siteUnverifiedUser")
    .map((entry) => entry.siteUrl);
}

export async function fetchPerformance(
  refreshTokenEncrypted: string,
  siteUrl: string,
  days = 28,
): Promise<Performance> {
  const token = await accessToken(refreshTokenEncrypted);

  /*
    Search Console data lags by two to three days, so the window ends three
    days ago. Ending it today would show a cliff at the right-hand edge
    every single time and have everyone asking what went wrong.
  */
  const end = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);
  const start = new Date(end.getTime() - days * 24 * 60 * 60 * 1000);
  const range = {
    startDate: start.toISOString().slice(0, 10),
    endDate: end.toISOString().slice(0, 10),
  };

  async function query(dimensions: string[], rowLimit: number) {
    const response = await fetch(
      `${API_BASE}/sites/${encodeURIComponent(siteUrl)}/searchAnalytics/query`,
      {
        method: "POST",
        headers: {
          authorization: `Bearer ${token}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({ ...range, dimensions, rowLimit }),
      },
    );
    if (!response.ok) {
      throw new Error(
        `Search Console refused the request (${response.status}).`,
      );
    }
    const data = (await response.json()) as { rows?: ApiRow[] };
    return (data.rows ?? []).map((row) => ({
      key: row.keys?.[0] ?? "",
      clicks: row.clicks,
      impressions: row.impressions,
      ctr: row.ctr,
      position: row.position,
    }));
  }

  const [byDate, topQueries, topPages] = await Promise.all([
    query(["date"], 400),
    query(["query"], 10),
    query(["page"], 10),
  ]);

  const totals = byDate.reduce(
    (sum, row) => ({
      clicks: sum.clicks + row.clicks,
      impressions: sum.impressions + row.impressions,
      ctr: 0,
      position: sum.position + row.position,
    }),
    { clicks: 0, impressions: 0, ctr: 0, position: 0 },
  );

  return {
    totals: {
      clicks: totals.clicks,
      impressions: totals.impressions,
      ctr: totals.impressions ? totals.clicks / totals.impressions : 0,
      position: byDate.length ? totals.position / byDate.length : 0,
    },
    byDate,
    topQueries,
    topPages,
  };
}
