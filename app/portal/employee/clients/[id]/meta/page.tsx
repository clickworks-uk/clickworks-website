import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { requireEmployee } from "@/lib/auth/guards";
import { getClient, listMetaAccounts } from "@/lib/portal/queries";
import { Panel, Empty, Badge } from "@/components/portal/Panel";
import { PageHeader } from "@/components/portal/PageHeader";
import { consentUrl, listPages, metaConfigured } from "@/lib/portal/meta";
import { decrypt } from "@/lib/crypto";
import { shortDate } from "@/lib/portal/format";
import { choosePage, disconnectMeta } from "./actions";

export default async function MetaPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  await requireEmployee();
  const { id } = await params;
  const { error } = await searchParams;

  const client = await getClient(id);
  if (!client) notFound();

  const accounts = await listMetaAccounts(id);
  const pending = (await cookies()).get("meta_pending")?.value;
  const back =
    client.kind === "house"
      ? { label: "Performance", href: "/portal/employee/performance" }
      : { label: client.name, href: `/portal/employee/clients/${id}` };

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        title="Facebook and Instagram"
        description={`Read-only access to ${client.name}'s Page and the Instagram account attached to it.`}
        breadcrumb={[back]}
      />

      {error ? (
        <p role="alert" className="mb-4 rounded-xl bg-[#fdeceb] px-4 py-3 text-[13px] text-[#8c1d18]">
          {error === "cancelled"
            ? "The connection was cancelled before it finished."
            : "Facebook did not complete the connection. Check the app's ID, secret and redirect address, then try again."}
        </p>
      ) : null}

      {!metaConfigured() ? (
        <Panel title="Not set up yet">
          <div className="space-y-3 px-5 py-5 text-[14px] leading-relaxed text-ink-muted">
            <p>
              This deployment has no Meta app, so there is nothing to connect
              to. To switch it on, create an app in the Meta developer console
              with Facebook Login, then set{" "}
              <code className="font-mono text-[13px] text-ink">META_APP_ID</code>,{" "}
              <code className="font-mono text-[13px] text-ink">META_APP_SECRET</code>{" "}
              and{" "}
              <code className="font-mono text-[13px] text-ink">META_REDIRECT_URI</code>.
            </p>
            <p>PORTAL-SETUP.md has the exact steps.</p>
          </div>
        </Panel>
      ) : accounts.length > 0 ? (
        <Panel title="Connected">
          <ul>
            {accounts.map((account) => (
              <li
                key={account.id}
                className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-line px-5 py-3.5 last:border-b-0"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-medium text-ink">{account.name}</p>
                  <p className="mt-0.5 text-[12px] text-ink-muted">
                    Connected {shortDate(account.connectedAt)}
                  </p>
                </div>
                <Badge
                  status="active"
                  label={account.kind === "instagram" ? "Instagram" : "Facebook"}
                />
              </li>
            ))}
          </ul>

          <form action={disconnectMeta} className="border-t border-line px-5 py-4">
            <input type="hidden" name="clientId" value={id} />
            <button
              type="submit"
              className="rounded-full border border-line px-5 py-2  pointer-coarse:inline-flex pointer-coarse:min-h-11 pointer-coarse:items-center pointer-coarse:justify-centertext-[14px] font-medium text-ink transition-colors hover:bg-paper-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Disconnect
            </button>
          </form>
        </Panel>
      ) : pending ? (
        <PagePicker clientId={id} token={pending} />
      ) : (
        <Panel title="Connect a Page">
          <div className="space-y-4 px-5 py-5">
            <p className="text-[14px] leading-relaxed text-ink-muted">
              Sign in with a Facebook account that manages {client.name}&rsquo;s
              Page. We ask only to read the Page&rsquo;s own insights — nothing
              that can post, and nothing about the people who follow it.
            </p>
            <a
              href={consentUrl(id)}
              className="inline-flex rounded-full bg-ink px-6 py-2.5 pointer-coarse:inline-flex pointer-coarse:min-h-11 pointer-coarse:items-center pointer-coarse:justify-center text-[14px] font-semibold text-white transition-colors hover:bg-ink-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Continue with Facebook
            </a>
          </div>
        </Panel>
      )}
    </div>
  );
}

async function PagePicker({
  clientId,
  token,
}: {
  clientId: string;
  token: string;
}) {
  let pages: Awaited<ReturnType<typeof listPages>> = [];
  try {
    pages = await listPages(decrypt(token));
  } catch {
    return (
      <Panel title="Facebook would not list the Pages">
        <Empty>Start again, and check the account manages the Page.</Empty>
      </Panel>
    );
  }

  if (pages.length === 0) {
    return (
      <Panel title="That account manages no Pages">
        <Empty>
          Ask for a Page role on the account first, then connect it here.
        </Empty>
      </Panel>
    );
  }

  return (
    <Panel title="Which Page?" description="Pick the one for this client.">
      <form action={choosePage} className="space-y-3 px-5 py-4">
        <input type="hidden" name="clientId" value={clientId} />
        {pages.map((page) => (
          <label key={page.id} className="flex items-start gap-3">
            <input type="radio" name="pageId" value={page.id} required className="mt-1" />
            <span>
              <span className="block text-[14px] text-ink">{page.name}</span>
              <span className="block text-[12px] text-ink-muted">
                {page.instagram
                  ? `Instagram @${page.instagram.username} comes with it`
                  : "No Instagram account attached"}
              </span>
            </span>
          </label>
        ))}
        <button
          type="submit"
          className="mt-2 rounded-full bg-ink px-6 py-2.5 pointer-coarse:inline-flex pointer-coarse:min-h-11 pointer-coarse:items-center pointer-coarse:justify-center text-[14px] font-semibold text-white transition-colors hover:bg-ink-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Connect
        </button>
      </form>
    </Panel>
  );
}
