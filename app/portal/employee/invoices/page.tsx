import Link from "next/link";
import { requireEmployee } from "@/lib/auth/guards";
import { listAllInvoices } from "@/lib/portal/queries";
import { Panel, Empty, Badge, Stat } from "@/components/portal/Panel";
import { PageHeader } from "@/components/portal/PageHeader";
import { money, shortDate } from "@/lib/portal/format";
import { markInvoicePaid } from "../actions";

export default async function AllInvoicesPage() {
  await requireEmployee();
  const rows = await listAllInvoices();

  const owing = rows.filter((invoice) => invoice.status === "sent");
  const owed = owing.reduce((sum, invoice) => sum + invoice.amountPence, 0);
  const paidThisYear = rows
    .filter(
      (invoice) =>
        invoice.status === "paid" &&
        invoice.issuedOn &&
        invoice.issuedOn.getFullYear() === new Date().getFullYear(),
    )
    .reduce((sum, invoice) => sum + invoice.amountPence, 0);

  return (
    <>
      <PageHeader title="Invoices" description="Across every client." />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        <Stat label="Outstanding" value={money(owed)} hint={`${owing.length} unpaid`} />
        <Stat
          label="Paid this year"
          value={money(paidThisYear)}
          hint={String(new Date().getFullYear())}
        />
        <Stat label="Invoices" value={String(rows.length)} hint="Issued in total" />
      </div>

      <Panel className="mt-6" title="All invoices">
        {rows.length === 0 ? (
          <Empty>Nothing raised yet. Invoices are raised on a client&rsquo;s page.</Empty>
        ) : (
          <ul>
            {rows.map((invoice) => (
              <li
                key={invoice.id}
                className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-line px-5 py-3.5 last:border-b-0"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-medium text-ink">
                    {invoice.description}
                  </p>
                  <p className="mt-0.5 text-[12px] text-ink-muted">
                    <Link
                      href={`/portal/employee/clients/${invoice.clientId}`}
                      className="hover:text-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent pointer-coarse:py-4"
                    >
                      {invoice.clientName}
                    </Link>
                    {" · "}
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
      </Panel>
    </>
  );
}
