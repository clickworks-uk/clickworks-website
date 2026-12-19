import { requireClient } from "@/lib/auth/guards";
import { listInvoices } from "@/lib/portal/queries";
import { Panel, Empty, Badge, Stat } from "@/components/portal/Panel";
import { PageHeader } from "@/components/portal/PageHeader";
import { money, shortDate } from "@/lib/portal/format";
import { COMPANY } from "@/lib/company";

/** Whether online card payment is switched on for this deployment. */
const PAYMENTS_LIVE = Boolean(process.env.STRIPE_SECRET_KEY);

export default async function ClientInvoicesPage() {
  const { clientId } = await requireClient();
  const rows = await listInvoices(clientId);

  const owing = rows.filter((invoice) => invoice.status === "sent");
  const owed = owing.reduce((sum, invoice) => sum + invoice.amountPence, 0);

  return (
    <>
      <PageHeader
        title="Invoices"
        description={owing.length ? `${owing.length} outstanding.` : "Nothing outstanding."}
      />

      <div className="grid grid-cols-2 gap-4">
        <Stat label="Outstanding" value={money(owed)} hint={`${owing.length} unpaid`} />
        <Stat label="Invoices" value={String(rows.length)} hint="On your account" />
      </div>

      <Panel className="mt-6" title="All invoices">
        {rows.length === 0 ? (
          <Empty>No invoices yet.</Empty>
        ) : (
          <ul>
            {rows.map((invoice) => (
              <li
                key={invoice.id}
                className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-line px-5 py-3.5 last:border-b-0"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-medium text-ink">{invoice.description}</p>
                  <p className="mt-0.5 text-[12px] text-ink-muted">
                    {invoice.reference} · issued {shortDate(invoice.issuedOn)} · due{" "}
                    {shortDate(invoice.dueOn)}
                    {invoice.paidAt ? ` · paid ${shortDate(invoice.paidAt)}` : ""}
                  </p>
                </div>
                <span className="text-[14px] font-medium text-ink">
                  {money(invoice.amountPence, invoice.currency)}
                </span>
                <Badge status={invoice.status} label={invoice.status} />
                {invoice.status === "sent" ? (
                  PAYMENTS_LIVE ? (
                    <a
                      href={`/portal/client/invoices/${invoice.id}/pay`}
                      className="rounded-full bg-accent px-4 py-1.5 pointer-coarse:inline-flex pointer-coarse:min-h-11 pointer-coarse:items-center pointer-coarse:justify-center text-[13px] font-semibold text-white transition-colors hover:bg-accent-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                      Pay
                    </a>
                  ) : (
                    <a
                      href={`mailto:${COMPANY.contactEmail}?subject=${encodeURIComponent(`Invoice ${invoice.reference}`)}`}
                      className="rounded-full border border-line px-4 py-1.5 pointer-coarse:inline-flex pointer-coarse:min-h-11 pointer-coarse:items-center pointer-coarse:justify-center text-[13px] font-medium text-ink transition-colors hover:bg-paper-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                      Ask about this invoice
                    </a>
                  )
                ) : null}
              </li>
            ))}
          </ul>
        )}

        {!PAYMENTS_LIVE ? (
          <p className="border-t border-line px-5 py-3 text-[12px] text-ink-muted">
            Card payment in the portal is not switched on yet. Until it is,
            invoices are paid the way they always have been and this page is
            where you can see what is outstanding.
          </p>
        ) : null}
      </Panel>
    </>
  );
}
