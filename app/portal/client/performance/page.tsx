import { requireClient } from "@/lib/auth/guards";
import { Performance } from "@/components/portal/Performance";
import { PageHeader } from "@/components/portal/PageHeader";

export default async function ClientPerformancePage() {
  const { clientId } = await requireClient();

  return (
    <>
      <PageHeader
        title="Performance"
        description="How you are doing in Google search, straight from Search Console."
      />
      <Performance clientId={clientId} canConnect={false} />
    </>
  );
}
