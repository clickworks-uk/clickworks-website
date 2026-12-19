import { notFound } from "next/navigation";
import { requireEmployee } from "@/lib/auth/guards";
import {
  getClient,
  listBookings,
  listInvoices,
  listProducts,
  listTasks,
} from "@/lib/portal/queries";
import { Panel, Empty, Badge } from "@/components/portal/Panel";
import { PageHeader } from "@/components/portal/PageHeader";
import Link from "next/link";
import { Performance } from "@/components/portal/Performance";
import { Scores } from "@/components/portal/Scores";
import { money, shortDate, dateAndTime, TASK_LABELS } from "@/lib/portal/format";
import {
  addProduct,
  addTask,
  createInvoice,
  markInvoicePaid,
  setTaskStatus,
} from "../../actions";

const input =
  "w-full rounded-xl border border-line bg-paper px-4 py-2.5 text-[15px] text-ink outline-none focus:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const submit =
  "rounded-full bg-ink px-6 py-2.5 pointer-coarse:inline-flex pointer-coarse:min-h-11 pointer-coarse:items-center pointer-coarse:justify-center text-[14px] font-semibold text-white transition-colors hover:bg-ink-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export default async function ClientPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireEmployee();
  const { id } = await params;

  const client = await getClient(id);
  if (!client) notFound();

  const [taskRows, productRows, invoiceRows, bookingRows] = await Promise.all([
    listTasks(id),
    listProducts(id),
    listInvoices(id),
    listBookings(id),
  ]);

  return (
    <>
      <PageHeader
        title={client.name}
        description={`Client since ${shortDate(client.createdAt)}`}
        breadcrumb={[{ label: "Clients", href: "/portal/employee/clients" }]}
      />

      <div className="space-y-5">

      {/* ---- tasks ---- */}
      <Panel title="Task list" description={`${taskRows.filter((t) => t.status !== "done").length} still open`}>
        {taskRows.length === 0 ? (
          <Empty>No tasks yet.</Empty>
        ) : (
          <ul>
            {taskRows.map((task) => (
              <li
                key={task.id}
                className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line px-5 py-3.5 last:border-b-0"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-medium text-ink">{task.title}</p>
                  {task.detail ? (
                    <p className="mt-0.5 text-[13px] text-ink-muted">{task.detail}</p>
                  ) : null}
                  <p className="mt-0.5 text-[12px] text-ink-muted">
                    {task.dueOn ? `Due ${shortDate(task.dueOn)}` : "No due date"}
                    {task.assigneeName ? ` · ${task.assigneeName}` : ""}
                  </p>
                </div>
                <form action={setTaskStatus} className="flex items-center gap-2">
                  <input type="hidden" name="taskId" value={task.id} />
                  <label className="sr-only" htmlFor={`status-${task.id}`}>
                    Status for {task.title}
                  </label>
                  <select
                    id={`status-${task.id}`}
                    name="status"
                    defaultValue={task.status}
                    className="pointer-coarse:min-h-11 rounded-lg border border-line bg-paper px-2.5 py-1.5 text-[13px] text-ink"
                  >
                    {Object.entries(TASK_LABELS).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    className="rounded-full border border-line px-3.5 py-1.5 pointer-coarse:inline-flex pointer-coarse:min-h-11 pointer-coarse:items-center pointer-coarse:justify-center text-[13px] font-medium text-ink transition-colors hover:bg-paper-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    Save
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}

        <form action={addTask} className="flex flex-wrap gap-3 border-t border-line px-5 py-4">
          <input type="hidden" name="clientId" value={id} />
          <label className="min-w-[200px] flex-[2]">
            <span className="sr-only">Task</span>
            <input name="title" required placeholder="What needs doing" className={input} />
          </label>
          <label className="min-w-[150px] flex-1">
            <span className="sr-only">Due date</span>
            <input name="dueOn" type="date" className={input} />
          </label>
          <button type="submit" className={submit}>
            Add task
          </button>
        </form>
      </Panel>

      {/* ---- products ---- */}
      <Panel title="Products" description="What this client is signed up to.">
        {productRows.length === 0 ? (
          <Empty>Nothing signed up yet.</Empty>
        ) : (
          <ul>
            {productRows.map((product) => (
              <li
                key={product.id}
                className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-line px-5 py-3.5 last:border-b-0"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-medium text-ink">{product.name}</p>
                  {product.detail ? (
                    <p className="mt-0.5 text-[13px] text-ink-muted">{product.detail}</p>
                  ) : null}
                  <p className="mt-0.5 text-[12px] text-ink-muted">
                    {product.startedOn ? `Started ${shortDate(product.startedOn)}` : "Not started"}
                  </p>
                </div>
                <span className="text-[14px] text-ink">
                  {product.monthlyPence ? `${money(product.monthlyPence)} / month` : "—"}
                </span>
                <Badge status={product.status} label={product.status} />
              </li>
            ))}
          </ul>
        )}

        <form action={addProduct} className="flex flex-wrap gap-3 border-t border-line px-5 py-4">
          <input type="hidden" name="clientId" value={id} />
          <label className="min-w-[200px] flex-[2]">
            <span className="sr-only">Product</span>
            <input name="name" required placeholder="Service name" className={input} />
          </label>
          <label className="min-w-[140px] flex-1">
            <span className="sr-only">Monthly fee in pounds</span>
            <input name="monthly" type="number" min="0" step="0.01" placeholder="£ / month" className={input} />
          </label>
          <button type="submit" className={submit}>
            Add product
          </button>
        </form>
      </Panel>

        {/* ---- performance ---- */}
        <Scores
          clientId={id}
          connectHref={`/portal/employee/clients/${id}/meta`}
          action={
            <Link
              href={`/portal/employee/clients/${id}/meta`}
              className="text-[13px] text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Connections
            </Link>
          }
        />

        <Performance clientId={id} canConnect />

      {/* ---- invoices ---- */}
      <Panel title="Invoices">
        {invoiceRows.length === 0 ? (
          <Empty>No invoices raised.</Empty>
        ) : (
          <ul>
            {invoiceRows.map((invoice) => (
              <li
                key={invoice.id}
                className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-line px-5 py-3.5 last:border-b-0"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-medium text-ink">{invoice.description}</p>
                  <p className="mt-0.5 text-[12px] text-ink-muted">
                    {invoice.reference} · issued {shortDate(invoice.issuedOn)} · due{" "}
                    {shortDate(invoice.dueOn)}
                  </p>
                </div>
                <span className="text-[14px] font-medium text-ink">
                  {money(invoice.amountPence, invoice.currency)}
                </span>
                <Badge status={invoice.status} label={invoice.status} />
                {invoice.status === "sent" ? (
                  <form action={markInvoicePaid}>
                    <input type="hidden" name="invoiceId" value={invoice.id} />
                    <button
                      type="submit"
                      className="rounded-full border border-line px-3.5 py-1.5 pointer-coarse:inline-flex pointer-coarse:min-h-11 pointer-coarse:items-center pointer-coarse:justify-center text-[13px] font-medium text-ink transition-colors hover:bg-paper-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                      Mark paid
                    </button>
                  </form>
                ) : null}
              </li>
            ))}
          </ul>
        )}

        <form action={createInvoice} className="flex flex-wrap gap-3 border-t border-line px-5 py-4">
          <input type="hidden" name="clientId" value={id} />
          <label className="min-w-[200px] flex-[2]">
            <span className="sr-only">Description</span>
            <input name="description" required placeholder="What it is for" className={input} />
          </label>
          <label className="min-w-[120px] flex-1">
            <span className="sr-only">Amount in pounds</span>
            <input name="amount" type="number" min="0" step="0.01" required placeholder="£" className={input} />
          </label>
          <label className="min-w-[150px] flex-1">
            <span className="sr-only">Due date</span>
            <input name="dueOn" type="date" className={input} />
          </label>
          <button type="submit" className={submit}>
            Raise invoice
          </button>
        </form>
      </Panel>

      {/* ---- meetings ---- */}
      <Panel title="Meetings" description="Booked by the client from their portal.">
        {bookingRows.length === 0 ? (
          <Empty>Nothing booked.</Empty>
        ) : (
          <ul>
            {bookingRows.map((booking) => (
              <li
                key={booking.id}
                className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-line px-5 py-3.5 last:border-b-0"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-medium text-ink">{booking.subject}</p>
                  <p className="mt-0.5 text-[12px] text-ink-muted">
                    {dateAndTime(booking.startsAt)}
                  </p>
                </div>
                <Badge status={booking.status} label={booking.status} />
              </li>
            ))}
          </ul>
        )}
        </Panel>
      </div>
    </>
  );
}
