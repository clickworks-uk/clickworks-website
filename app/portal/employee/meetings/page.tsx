import Link from "next/link";
import { requireEmployee } from "@/lib/auth/guards";
import { listAllBookings } from "@/lib/portal/queries";
import { Panel, Empty, Badge } from "@/components/portal/Panel";
import { PageHeader } from "@/components/portal/PageHeader";
import { dateAndTime } from "@/lib/portal/format";

export default async function AllMeetingsPage() {
  await requireEmployee();
  const rows = await listAllBookings();

  const requested = rows.filter((booking) => booking.status === "requested");
  const confirmed = rows.filter((booking) => booking.status === "confirmed");

  return (
    <>
      <PageHeader
        title="Meetings"
        description="What clients have booked from their portal."
      />

      <Panel
        title="Waiting on you"
        description="Requested, not yet confirmed."
      >
        {requested.length === 0 ? (
          <Empty>Nothing waiting.</Empty>
        ) : (
          <BookingList rows={requested} />
        )}
      </Panel>

      <Panel className="mt-5" title="Confirmed">
        {confirmed.length === 0 ? (
          <Empty>Nothing in the diary.</Empty>
        ) : (
          <BookingList rows={confirmed} />
        )}
      </Panel>
    </>
  );
}

type Row = Awaited<ReturnType<typeof listAllBookings>>[number];

function BookingList({ rows }: { rows: Row[] }) {
  return (
    <ul>
      {rows.map((booking) => (
        <li
          key={booking.id}
          className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-line px-5 py-3.5 last:border-b-0"
        >
          <div className="min-w-0 flex-1">
            <p className="text-[14px] font-medium text-ink">{booking.subject}</p>
            <p className="mt-0.5 text-[12px] text-ink-muted">
              <Link
                href={`/portal/employee/clients/${booking.clientId}`}
                className="hover:text-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent pointer-coarse:py-4"
              >
                {booking.clientName}
              </Link>
              {" · "}
              {dateAndTime(booking.startsAt)}
            </p>
            {booking.notes ? (
              <p className="mt-1 text-[13px] text-ink-muted">{booking.notes}</p>
            ) : null}
          </div>
          <Badge status={booking.status} label={booking.status} />
        </li>
      ))}
    </ul>
  );
}
