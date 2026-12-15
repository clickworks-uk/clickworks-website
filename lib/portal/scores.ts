import { getSearchConsoleSite, listMetaAccounts } from "@/lib/portal/queries";
import {
  fetchPerformance,
  searchConsoleConfigured,
} from "@/lib/portal/search-console";
import {
  fetchInstagramScores,
  fetchPageScores,
  metaConfigured,
  type Score,
} from "@/lib/portal/meta";

/*
  The headline numbers, gathered from everywhere they come from.

  One function so the dashboard strip and the performance page cannot
  disagree with each other. Each source reports its own state, and there
  are four of them — not configured, not connected, connected but it would
  not answer, and here are the numbers. They are different things and a
  page that collapses them into "0" is lying about three of them.
*/

export type SourceState =
  | { state: "unconfigured" }
  | { state: "disconnected" }
  | { state: "error"; message: string }
  | { state: "ok"; account: string; scores: Score[] };

export type Source = {
  key: "search" | "facebook" | "instagram";
  name: string;
} & SourceState;

const WINDOW_DAYS = 28;

async function searchSource(clientId: string): Promise<Source> {
  const base = { key: "search", name: "Google Search" } as const;

  if (!searchConsoleConfigured()) return { ...base, state: "unconfigured" };

  const site = await getSearchConsoleSite(clientId);
  if (!site) return { ...base, state: "disconnected" };

  try {
    const data = await fetchPerformance(
      site.refreshTokenEncrypted,
      site.siteUrl,
      WINDOW_DAYS,
    );
    return {
      ...base,
      state: "ok",
      account: site.siteUrl,
      scores: [
        { label: "Clicks", value: data.totals.clicks, kind: "window" },
        { label: "Impressions", value: data.totals.impressions, kind: "window" },
        {
          // Stored as a percentage so one number type covers every score.
          label: "Click-through",
          value: Math.round(data.totals.ctr * 1000) / 10,
          kind: "window",
        },
        {
          label: "Avg. position",
          value: Math.round(data.totals.position * 10) / 10,
          kind: "total",
        },
      ],
    };
  } catch (error) {
    return {
      ...base,
      state: "error",
      message: error instanceof Error ? error.message : "Google would not answer.",
    };
  }
}

async function metaSources(clientId: string): Promise<Source[]> {
  const facebook = { key: "facebook", name: "Facebook" } as const;
  const instagram = { key: "instagram", name: "Instagram" } as const;

  if (!metaConfigured()) {
    return [
      { ...facebook, state: "unconfigured" },
      { ...instagram, state: "unconfigured" },
    ];
  }

  const accounts = await listMetaAccounts(clientId);
  const page = accounts.find((row) => row.kind === "facebook_page");
  const insta = accounts.find((row) => row.kind === "instagram");

  const results = await Promise.all([
    page
      ? fetchPageScores(page.accessTokenEncrypted, page.accountId, WINDOW_DAYS)
          .then<Source>((data) => ({ ...facebook, state: "ok", ...data }))
          .catch<Source>((error: unknown) => ({
            ...facebook,
            state: "error",
            message:
              error instanceof Error ? error.message : "Meta would not answer.",
          }))
      : Promise.resolve<Source>({ ...facebook, state: "disconnected" }),
    insta
      ? fetchInstagramScores(
          insta.accessTokenEncrypted,
          insta.accountId,
          WINDOW_DAYS,
        )
          .then<Source>((data) => ({ ...instagram, state: "ok", ...data }))
          .catch<Source>((error: unknown) => ({
            ...instagram,
            state: "error",
            message:
              error instanceof Error ? error.message : "Meta would not answer.",
          }))
      : Promise.resolve<Source>({ ...instagram, state: "disconnected" }),
  ]);

  return results;
}

export async function gatherScores(clientId: string): Promise<Source[]> {
  const [search, meta] = await Promise.all([
    searchSource(clientId),
    metaSources(clientId),
  ]);
  return [search, ...meta];
}

/** How a score reads: 12.4% for a rate, 1,240 for a count. */
export function formatScore(score: Score): string {
  if (score.label === "Click-through") return `${score.value.toFixed(1)}%`;
  if (score.label === "Avg. position") return score.value.toFixed(1);
  return score.value.toLocaleString("en-GB");
}

export const SCORE_WINDOW_DAYS = WINDOW_DAYS;
