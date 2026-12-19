import Link from "next/link";
import { requireEmployee } from "@/lib/auth/guards";
import { getHouseClient, listMetaAccounts, getSearchConsoleSite } from "@/lib/portal/queries";
import { Scores } from "@/components/portal/Scores";
import { Performance } from "@/components/portal/Performance";
import { Panel } from "@/components/portal/Panel";
import { PageHeader } from "@/components/portal/PageHeader";
import { SCORE_WINDOW_DAYS } from "@/lib/portal/scores";
import { SITE_URL } from "@/lib/company";

/*
  Clickworks' own numbers, read the same way a client's are.

  The house row is a client row with kind = "house", so everything from the
  connect flow to the queries is the code that already existed — there is no
  second path to keep in step.
*/
export default async function HousePerformancePage() {
  await requireEmployee();
  const house = await getHouseClient();

  const [meta, search] = await Promise.all([
    listMetaAccounts(house.id),
    getSearchConsoleSite(house.id),
  ]);

  const domain = SITE_URL.replace(/^https?:\/\//, "");

  return (
    <>
      <PageHeader
        title="Performance"
        description={`How ${domain} is doing. Last ${SCORE_WINDOW_DAYS} days.`}
      />

      <Scores
        clientId={house.id}
        connectHref={`/portal/employee/clients/${house.id}/search-console`}
        title="Scores"
        description={`Google Search, Facebook and Instagram. Last ${SCORE_WINDOW_DAYS} days.`}
      />

      <Panel className="mt-5" title="Connections" description="What is linked, and what is not.">
        <ul>
          <li className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-line px-5 py-3.5">
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-medium text-ink">Google Search Console</p>
              <p className="mt-0.5 text-[12px] text-ink-muted">
                {search ? search.siteUrl : `Not connected — ${domain} is the property to pick.`}
              </p>
            </div>
            <Link
              href={`/portal/employee/clients/${house.id}/search-console`}
              className="rounded-full border border-line px-4 py-1.5 pointer-coarse:inline-flex pointer-coarse:min-h-11 pointer-coarse:items-center pointer-coarse:justify-center text-[13px] font-medium text-ink transition-colors hover:bg-paper-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {search ? "Manage" : "Connect"}
            </Link>
          </li>
          <li className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3.5">
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-medium text-ink">Facebook and Instagram</p>
              <p className="mt-0.5 text-[12px] text-ink-muted">
                {meta.length
                  ? meta.map((account) => account.name).join(" · ")
                  : "Not connected — pick the Clickworks Page."}
              </p>
            </div>
            <Link
              href={`/portal/employee/clients/${house.id}/meta`}
              className="rounded-full border border-line px-4 py-1.5 pointer-coarse:inline-flex pointer-coarse:min-h-11 pointer-coarse:items-center pointer-coarse:justify-center text-[13px] font-medium text-ink transition-colors hover:bg-paper-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {meta.length ? "Manage" : "Connect"}
            </Link>
          </li>
        </ul>
      </Panel>

      <div className="mt-5">
        <Performance clientId={house.id} canConnect={false} />
      </div>
    </>
  );
}
