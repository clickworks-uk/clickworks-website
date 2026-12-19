import { Panel, Empty, Stat } from "@/components/portal/Panel";
import { getSearchConsoleSite } from "@/lib/portal/queries";
import {
  fetchPerformance,
  searchConsoleConfigured,
  type Performance as PerformanceData,
} from "@/lib/portal/search-console";

/*
  Search performance, straight from Google Search Console.

  When there is nothing connected this says so. It does not draw an empty
  chart: a flat line at zero and "no data" look identical to a client, and
  only one of them is true.
*/
export async function Performance({
  clientId,
  canConnect,
}: {
  clientId: string;
  canConnect: boolean;
}) {
  if (!searchConsoleConfigured()) {
    return (
      <Panel title="Search performance">
        <Empty>
          Search Console is not set up on this deployment yet. Once the Google
          credentials are in place, clients&rsquo; properties can be connected
          here.
        </Empty>
      </Panel>
    );
  }

  const site = await getSearchConsoleSite(clientId);

  if (!site) {
    return (
      <Panel title="Search performance">
        <div className="px-5 py-8 text-center">
          <p className="text-[13px] text-ink-muted">
            No Search Console property is connected for this client.
          </p>
          {canConnect ? (
            <a
              href={`/portal/employee/clients/${clientId}/search-console`}
              className="mt-4 inline-flex rounded-full bg-ink px-6 py-2.5 pointer-coarse:inline-flex pointer-coarse:min-h-11 pointer-coarse:items-center pointer-coarse:justify-center text-[14px] font-semibold text-white transition-colors hover:bg-ink-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Connect Search Console
            </a>
          ) : null}
        </div>
      </Panel>
    );
  }

  let data: PerformanceData;
  try {
    data = await fetchPerformance(site.refreshTokenEncrypted, site.siteUrl);
  } catch {
    return (
      <Panel title="Search performance" description={site.siteUrl}>
        <Empty>
          Google would not return this property&rsquo;s data just now. The
          connection may need granting again.
        </Empty>
      </Panel>
    );
  }

  const pct = (value: number) => `${(value * 100).toFixed(1)}%`;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Clicks" value={data.totals.clicks.toLocaleString("en-GB")} hint="Last 28 days" />
        <Stat label="Impressions" value={data.totals.impressions.toLocaleString("en-GB")} hint="Last 28 days" />
        <Stat label="Click-through" value={pct(data.totals.ctr)} hint="Clicks ÷ impressions" />
        <Stat label="Avg. position" value={data.totals.position.toFixed(1)} hint="Lower is better" />
      </div>

      <Panel title="Clicks by day" description={site.siteUrl}>
        {data.byDate.length === 0 ? (
          <Empty>Google has no data for this window yet.</Empty>
        ) : (
          <Chart rows={data.byDate} />
        )}
      </Panel>

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Top queries">
          <RowList rows={data.topQueries} />
        </Panel>
        <Panel title="Top pages">
          <RowList rows={data.topPages} />
        </Panel>
      </div>
    </div>
  );
}

function Chart({ rows }: { rows: { key: string; clicks: number }[] }) {
  const peak = Math.max(...rows.map((row) => row.clicks), 1);

  return (
    <div className="px-5 py-5">
      <div className="flex h-32 items-end gap-[3px]" aria-hidden="true">
        {rows.map((row) => (
          <div
            key={row.key}
            className="flex-1 rounded-t-[2px] bg-accent/80"
            style={{ height: `${Math.max((row.clicks / peak) * 100, 2)}%` }}
          />
        ))}
      </div>
      <p className="mt-3 text-[12px] text-ink-muted">
        {rows.length} days, peaking at {peak.toLocaleString("en-GB")} clicks on{" "}
        {rows.reduce((best, row) => (row.clicks > best.clicks ? row : best)).key}
        .
      </p>
    </div>
  );
}

function RowList({
  rows,
}: {
  rows: { key: string; clicks: number; impressions: number }[];
}) {
  if (rows.length === 0) return <Empty>Nothing in this window.</Empty>;

  return (
    <ul>
      {rows.map((row) => (
        <li
          key={row.key}
          className="flex items-baseline gap-4 border-b border-line px-5 py-3 last:border-b-0"
        >
          <span className="min-w-0 flex-1 truncate text-[14px] text-ink">
            {row.key}
          </span>
          <span className="shrink-0 text-[13px] font-medium text-ink">
            {row.clicks.toLocaleString("en-GB")}
          </span>
          <span className="shrink-0 text-[12px] text-ink-muted">
            of {row.impressions.toLocaleString("en-GB")}
          </span>
        </li>
      ))}
    </ul>
  );
}
