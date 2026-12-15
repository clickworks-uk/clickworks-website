import { requireClient } from "@/lib/auth/guards";
import { Performance } from "@/components/portal/Performance";
import { Scores } from "@/components/portal/Scores";
import { PageHeader } from "@/components/portal/PageHeader";
import { SCORE_WINDOW_DAYS } from "@/lib/portal/scores";

export default async function ClientPerformancePage() {
  const { clientId } = await requireClient();

  return (
    <>
      <PageHeader
        title="Performance"
        description={`Google Search, Facebook and Instagram. Last ${SCORE_WINDOW_DAYS} days.`}
      />

      {/* No connect links here: a client cannot grant their own access. */}
      <Scores clientId={clientId} title="Scores" />

      <div className="mt-5">
        <Performance clientId={clientId} canConnect={false} />
      </div>
    </>
  );
}
