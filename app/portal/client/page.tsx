import Link from "next/link";
import { requireClient } from "@/lib/auth/guards";
import {
  getClient,
  listBookings,
  listInvoices,
  listProducts,
} from "@/lib/portal/queries";
import { Panel, Empty, Badge, Stat } from "@/components/portal/Panel";
import { PageHeader } from "@/components/portal/PageHeader";
import { money, shortDate, dateAndTime } from "@/lib/portal/format";

export default async function ClientOverview() {
  const { clientId } = await requireClient();
  const client = await getClient(clientId);

  const [productRows, invoiceRows, bookingRows] = await Promise.all([
    listProducts(clientId),
    listInvoices(clientId),
    listBookings(clientId),
  ]);

  const owing = invoiceRows.filter((invoice) => invoice.status === "sent");
  const owed = owing.reduce((sum, invoice) => sum + invoice.amountPence, 0);
  const active = productRows.filter((product) => product.status === "active");
  const nextMeeting = bookingRows.find(
    (booking) => booking.startsAt.getTime() >= Date.now(),
  );

  return (
    <>
      <PageHeader
        title={client?.name ?? "Your account"}
        description="Where everything we are doing for you lives."
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        <Stat
          label="Services"
          value={String(active.length)}
          hint={active.length === 1 ? "Active" : "Active with us"}
        />
        <Stat
          label="Outstanding"
          value={money(owed)}
          hint={owing.length ? `${owing.length} unpaid` : "Nothing due"}
        />
        <Stat
          label="Next meeting"
          value={nextMeeting ? shortDate(nextMeeting.startsAt) : "—"}
          hint={nextMeeting ? nextMeeting.subject : "Nothing booked"}
        />
      </div>

      <Panel className="mt-6" title="What we are doing for you">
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

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Panel
          title="Invoices"
          description={owing.length ? `${owing.length} outstanding.` : "Nothing outstanding."}
          action={
            <Link
              href="/portal/client/invoices"
              className="text-[13px] text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              See all
            </Link>
          }
        >
          {invoiceRows.length === 0 ? (
            <Empty>No invoices yet.</Empty>
          ) : (
            <ul>
              {invoiceRows.slice(0, 4).map((invoice) => (
                <li
                  key={invoice.id}
                  className="flex items-center gap-4 border-b border-line px-5 py-3 last:border-b-0"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] text-ink">{invoice.description}</p>
                    <p className="mt-0.5 text-[12px] text-ink-muted">
                      due {shortDate(invoice.dueOn)}
                    </p>
                  </div>
                  <span className="text-[14px] font-medium text-ink">
                    {money(invoice.amountPence, invoice.currency)}
                  </span>
                  <Badge status={invoice.status} label={invoice.status} />
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel
          title="Meetings"
          action={
            <Link
              href="/portal/client/meetings"
              className="text-[13px] text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Book one
            </Link>
          }
        >
          {bookingRows.length === 0 ? (
            <Empty>Nothing booked.</Empty>
          ) : (
            <ul>
              {bookingRows.slice(0, 4).map((booking) => (
                <li
                  key={booking.id}
                  className="flex items-center gap-4 border-b border-line px-5 py-3 last:border-b-0"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] text-ink">{booking.subject}</p>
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
