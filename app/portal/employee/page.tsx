import Link from "next/link";
import { requireEmployee } from "@/lib/auth/guards";
import { listClientsWithCounts } from "@/lib/portal/queries";
import { Panel, Empty } from "@/components/portal/Panel";
import { createClient } from "./actions";

export default async function EmployeeHome() {
  const session = await requireEmployee();
  const rows = await listClientsWithCounts();

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-[28px] font-semibold tracking-tight text-ink">
          Clients
        </h1>
        <p className="mt-1 text-[15px] text-ink-muted">
          Signed in as {session.user.name ?? session.user.email}.
        </p>
      </header>

      <Panel title="Every client" description="Open a client to see their tasks, products and search performance.">
        {rows.length === 0 ? (
          <Empty>No clients yet. Add the first one below.</Empty>
        ) : (
          <ul>
            {rows.map((row) => (
              <li key={row.id} className="border-b border-line last:border-b-0">
                <Link
                  href={`/portal/employee/clients/${row.id}`}
                  className="flex flex-wrap items-center gap-x-6 gap-y-1 px-5 py-4 transition-colors hover:bg-paper-soft focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
                >
                  <span className="min-w-0 flex-1 text-[15px] font-medium text-ink">
                    {row.name}
                  </span>
                  <span className="text-[13px] text-ink-muted">
                    {row.openTasks} open {row.openTasks === 1 ? "task" : "tasks"}
                  </span>
                  <span className="text-[13px] text-ink-muted">
                    {row.activeProducts} active
                  </span>
                  <span className="text-[13px] text-ink-muted">
                    {row.unpaidInvoices} unpaid
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel title="Add a client">
        <form action={createClient} className="flex flex-wrap gap-3 px-5 py-4">
          <label className="min-w-[220px] flex-1">
            <span className="sr-only">Client name</span>
            <input
              name="name"
              required
              placeholder="Company name"
              className="w-full rounded-xl border border-line bg-paper px-4 py-2.5 text-[15px] text-ink outline-none focus:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            />
          </label>
          <button
            type="submit"
            className="rounded-full bg-ink px-6 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-ink-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Add client
          </button>
        </form>
      </Panel>
    </div>
  );
}
