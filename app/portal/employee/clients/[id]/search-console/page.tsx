import Link from "next/link";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { requireEmployee } from "@/lib/auth/guards";
import { getClient, getSearchConsoleSite } from "@/lib/portal/queries";
import { Panel, Empty } from "@/components/portal/Panel";
import {
  consentUrl,
  listProperties,
  searchConsoleConfigured,
} from "@/lib/portal/search-console";
import { chooseProperty, disconnectSearchConsole } from "./actions";

export default async function SearchConsolePage({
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

  const connected = await getSearchConsoleSite(id);
  const pendingToken = (await cookies()).get("sc_pending")?.value;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <header>
        <Link
          href={`/portal/employee/clients/${id}`}
          className="text-[13px] text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          ← {client.name}
        </Link>
        <h1 className="mt-2 text-[26px] font-semibold tracking-tight text-ink">
          Search Console
        </h1>
      </header>

      {error ? (
        <p role="alert" className="mb-4 rounded-xl bg-[#fdeceb] px-4 py-3 text-[13px] text-[#8c1d18]">
          {error === "cancelled"
            ? "The connection was cancelled before it finished."
            : "Google did not complete the connection. Check the app's ID, secret and redirect address, then try again."}
        </p>
      ) : null}

      {!searchConsoleConfigured() ? (
        <Panel title="Not set up yet">
          <div className="space-y-3 px-5 py-5 text-[14px] leading-relaxed text-ink-muted">
            <p>
              This deployment has no Google credentials, so there is nothing to
              connect to. To switch it on, create an OAuth client in the Google
              Cloud console with the Search Console API enabled, then set{" "}
              <code className="font-mono text-[13px] text-ink">GOOGLE_CLIENT_ID</code>,{" "}
              <code className="font-mono text-[13px] text-ink">GOOGLE_CLIENT_SECRET</code>{" "}
              and{" "}
              <code className="font-mono text-[13px] text-ink">GOOGLE_REDIRECT_URI</code>.
            </p>
            <p>PORTAL-SETUP.md has the exact steps.</p>
          </div>
        </Panel>
      ) : connected ? (
        <Panel title="Connected" description={connected.siteUrl}>
          <form action={disconnectSearchConsole} className="px-5 py-4">
            <input type="hidden" name="clientId" value={id} />
            <button
              type="submit"
              className="rounded-full border border-line px-5 py-2  pointer-coarse:inline-flex pointer-coarse:min-h-11 pointer-coarse:items-center pointer-coarse:justify-centertext-[14px] font-medium text-ink transition-colors hover:bg-paper-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Disconnect
            </button>
          </form>
        </Panel>
      ) : pendingToken ? (
        <PropertyPicker clientId={id} token={pendingToken} />
      ) : (
        <Panel title="Connect a property">
          <div className="space-y-4 px-5 py-5">
            <p className="text-[14px] leading-relaxed text-ink-muted">
              Sign in with a Google account that already has access to{" "}
              {client.name}&rsquo;s Search Console property. We ask for
              read-only access and keep nothing but the token needed to read
              it.
            </p>
            <a
              href={consentUrl(id)}
              className="inline-flex rounded-full bg-ink px-6 py-2.5 pointer-coarse:inline-flex pointer-coarse:min-h-11 pointer-coarse:items-center pointer-coarse:justify-center text-[14px] font-semibold text-white transition-colors hover:bg-ink-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Continue with Google
            </a>
          </div>
        </Panel>
      )}
    </div>
  );
}

async function PropertyPicker({
  clientId,
  token,
}: {
  clientId: string;
  token: string;
}) {
  let properties: string[] = [];
  try {
    properties = await listProperties(token);
  } catch {
    return (
      <Panel title="Google would not list the properties">
        <Empty>Start again, and check the account has Search Console access.</Empty>
      </Panel>
    );
  }

  if (properties.length === 0) {
    return (
      <Panel title="That account has no verified properties">
        <Empty>
          Verify the site in Search Console first, then connect it here.
        </Empty>
      </Panel>
    );
  }

  return (
    <Panel title="Which property?" description="Pick the one for this client.">
      <form action={chooseProperty} className="space-y-3 px-5 py-4">
        <input type="hidden" name="clientId" value={clientId} />
        {properties.map((property) => (
          <label key={property} className="flex items-center gap-3">
            <input type="radio" name="siteUrl" value={property} required />
            <span className="text-[14px] text-ink">{property}</span>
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
