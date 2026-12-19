import { requireClient } from "@/lib/auth/guards";
import { listBookings } from "@/lib/portal/queries";
import { Panel, Empty, Badge } from "@/components/portal/Panel";
import { PageHeader } from "@/components/portal/PageHeader";
import { dateAndTime } from "@/lib/portal/format";
import { BookingForm } from "../BookingForm";
import { cancelBooking } from "../actions";

export default async function ClientMeetingsPage() {
  const { clientId } = await requireClient();
  const rows = await listBookings(clientId);

  return (
    <>
      <PageHeader
        title="Meetings"
        description="Half an hour with us, whenever you need it."
      />

      <Panel title="Book a meeting">
        <BookingForm />
      </Panel>

      <Panel className="mt-5" title="Booked">
        {rows.length === 0 ? (
          <Empty>Nothing booked.</Empty>
        ) : (
          <ul>
            {rows.map((booking) => (
              <li
                key={booking.id}
                className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-line px-5 py-3.5 last:border-b-0"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-medium text-ink">{booking.subject}</p>
                  <p className="mt-0.5 text-[12px] text-ink-muted">
                    {dateAndTime(booking.startsAt)}
                  </p>
                  {booking.notes ? (
                    <p className="mt-1 text-[13px] text-ink-muted">{booking.notes}</p>
                  ) : null}
                </div>
                <Badge status={booking.status} label={booking.status} />
                <form action={cancelBooking}>
                  <input type="hidden" name="bookingId" value={booking.id} />
                  <button
                    type="submit"
                    className="rounded-full border border-line px-3.5 py-1.5 pointer-coarse:inline-flex pointer-coarse:min-h-11 pointer-coarse:items-center pointer-coarse:justify-center text-[13px] font-medium text-ink transition-colors hover:bg-paper-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    Cancel
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  );
}
