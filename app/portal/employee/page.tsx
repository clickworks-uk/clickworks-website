import Link from "next/link";
import { requireEmployee } from "@/lib/auth/guards";
import {
  getHouseClient,
  listAllBookings,
  listAllTasks,
  listClientsWithCounts,
  teamTotals,
} from "@/lib/portal/queries";
import { Scores } from "@/components/portal/Scores";
import { Panel, Empty, Stat, Badge } from "@/components/portal/Panel";
import { PageHeader } from "@/components/portal/PageHeader";
import { money, shortDate, dateAndTime, TASK_LABELS } from "@/lib/portal/format";

export default async function TeamDashboard() {
  await requireEmployee();
  const [totals, tasks, bookings, clients, house] = await Promise.all([
    teamTotals(),
    listAllTasks(),
    listAllBookings(),
    listClientsWithCounts(),
    getHouseClient(),
  ]);

  const open = tasks.filter((task) => task.status !== "done");
  const now = Date.now();
  const overdue = open.filter(
    (task) => task.dueOn && task.dueOn.getTime() < now,
  );
  const next = bookings.filter((b) => b.startsAt.getTime() >= now).slice(0, 5);

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Everything across every client, in one place."
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Clients" value={String(totals.clients)} />
        <Stat
          label="Open tasks"
          value={String(totals.openTasks)}
          hint={totals.overdueTasks ? `${totals.overdueTasks} overdue` : "None overdue"}
        />
        <Stat
          label="Unpaid"
          value={money(totals.unpaidPence)}
          hint={`${totals.unpaidInvoices} ${totals.unpaidInvoices === 1 ? "invoice" : "invoices"}`}
        />
        <Stat label="Meetings booked" value={String(totals.upcomingMeetings)} />
      </div>

      {/* Clickworks' own numbers, not a client's. */}
      <div className="mt-6">
        <Scores
          clientId={house.id}
          connectHref="/portal/employee/performance"
          description="How getclickworks.com is doing. Last 28 days."
          action={
            <Link
              href="/portal/employee/performance"
              className="text-[13px] text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              In full
            </Link>
          }
        />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Panel
          title={overdue.length ? "Overdue" : "Next up"}
          description={
            overdue.length
              ? "Past their due date and not done."
              : "The oldest open tasks across every client."
          }
          action={
            <Link
              href="/portal/employee/tasks"
              className="text-[13px] text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              All tasks
            </Link>
          }
        >
          {(overdue.length ? overdue : open).length === 0 ? (
            <Empty>Nothing open. Enjoy it.</Empty>
          ) : (
            <ul>
              {(overdue.length ? overdue : open).slice(0, 6).map((task) => (
                <li
                  key={task.id}
                  className="flex items-center gap-3 border-b border-line px-5 py-3 last:border-b-0"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] text-ink">{task.title}</p>
                    <p className="mt-0.5 text-[12px] text-ink-muted">
                      <Link
                        href={`/portal/employee/clients/${task.clientId}`}
                        className="hover:text-ink hover:underline"
                      >
                        {task.clientName}
                      </Link>
                      {task.dueOn ? ` · due ${shortDate(task.dueOn)}` : ""}
                    </p>
                  </div>
                  <Badge status={task.status} label={TASK_LABELS[task.status]} />
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel
          title="Meetings"
          description="What clients have booked."
          action={
            <Link
              href="/portal/employee/meetings"
              className="text-[13px] text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              All meetings
            </Link>
          }
        >
          {next.length === 0 ? (
            <Empty>Nothing in the diary.</Empty>
          ) : (
            <ul>
              {next.map((booking) => (
                <li
                  key={booking.id}
                  className="flex items-center gap-3 border-b border-line px-5 py-3 last:border-b-0"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] text-ink">{booking.subject}</p>
                    <p className="mt-0.5 text-[12px] text-ink-muted">
                      {booking.clientName} · {dateAndTime(booking.startsAt)}
                    </p>
                  </div>
                  <Badge status={booking.status} label={booking.status} />
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <Panel
        className="mt-5"
        title="Clients"
        description="Open one to see their tasks, products and search performance."
        action={
          <Link
            href="/portal/employee/clients"
            className="text-[13px] text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            All clients
          </Link>
        }
      >
        {clients.length === 0 ? (
          <Empty>No clients yet.</Empty>
        ) : (
          <ul>
            {clients.slice(0, 6).map((client) => (
              <li key={client.id} className="border-b border-line last:border-b-0">
                <Link
                  href={`/portal/employee/clients/${client.id}`}
                  className="flex flex-wrap items-center gap-x-6 gap-y-1 px-5 py-3.5 transition-colors hover:bg-paper-soft focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
                >
                  <span className="min-w-0 flex-1 text-[14px] font-medium text-ink">
                    {client.name}
                  </span>
                  <span className="text-[13px] text-ink-muted">
                    {client.openTasks} open
                  </span>
                  <span className="text-[13px] text-ink-muted">
                    {client.unpaidInvoices} unpaid
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  );
}
