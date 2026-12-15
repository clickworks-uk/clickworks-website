import { requireClient } from "@/lib/auth/guards";
import {
  getClient,
  listBookings,
  listInvoices,
  listProducts,
} from "@/lib/portal/queries";
import { Panel, Empty, Badge } from "@/components/portal/Panel";
import { Performance } from "@/components/portal/Performance";
import { money, shortDate, dateAndTime } from "@/lib/portal/format";
import { COMPANY } from "@/lib/company";
import { BookingForm } from "./BookingForm";
import { cancelBooking } from "./actions";

/** Whether online card payment is switched on for this deployment. */
const PAYMENTS_LIVE = Boolean(process.env.STRIPE_SECRET_KEY);

export default async function ClientPortal() {
  const { session, clientId } = await requireClient();
  const client = await getClient(clientId);

  const [productRows, invoiceRows, bookingRows] = await Promise.all([
    listProducts(clientId),
    listInvoices(clientId),
    listBookings(clientId),
  ]);

  const owing = invoiceRows.filter((invoice) => invoice.status === "sent");

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-[28px] font-semibold tracking-tight text-ink">
          {client?.name ?? "Your account"}
        </h1>
        <p className="mt-1 text-[15px] text-ink-muted">
          Signed in as {session.user.name ?? session.user.email}.
        </p>
      </header>

      <Performance clientId={clientId} canConnect={false} />

      <Panel title="What we are doing for you">
        {productRows.length === 0 ? (
          <Empty>Nothing on your account yet.</Empty>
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
                </div>
                <span className="text-[14px] text-ink">
                  {product.monthlyPence ? `${money(product.monthlyPence)} / month` : "—"}
                </span>
                <Badge status={product.status} label={product.status} />
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel
        title="Invoices"
        description={
          owing.length === 0
            ? "Nothing outstanding."
            : `${owing.length} outstanding.`
        }
      >
        {invoiceRows.length === 0 ? (
          <Empty>No invoices yet.</Empty>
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
                      className="rounded-full bg-accent px-4 py-1.5 text-[13px] font-semibold text-white transition-colors hover:bg-accent-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                      Pay
                    </a>
                  ) : (
                    <a
                      href={`mailto:${COMPANY.contactEmail}?subject=${encodeURIComponent(`Invoice ${invoice.reference}`)}`}
                      className="rounded-full border border-line px-4 py-1.5 text-[13px] font-medium text-ink transition-colors hover:bg-paper-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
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

      <Panel title="Meetings" description="Book half an hour with us.">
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
                <form action={cancelBooking}>
                  <input type="hidden" name="bookingId" value={booking.id} />
                  <button
                    type="submit"
                    className="rounded-full border border-line px-3.5 py-1.5 text-[13px] font-medium text-ink transition-colors hover:bg-paper-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    Cancel
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}

        <div className="border-t border-line">
          <BookingForm />
        </div>
      </Panel>
    </div>
  );
}
