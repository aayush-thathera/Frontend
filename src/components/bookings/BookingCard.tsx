"use client";

import { useState } from "react";
import type { Booking, Flight } from "@/lib/types";
import { StatusBadge } from "./StatusBadge";
import { formatFlightDate, formatFlightTime, formatPrice } from "@/lib/format";
import { createClient } from "@/lib/supabase/client";

interface Props {
  booking: Booking & { flight: Flight };
  onUpdated: () => void;
}

export default function BookingCard({ booking, onUpdated }: Props) {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const supabase = createClient();

  const flight = booking.flight;
  const passenger = booking.passengers?.[0];

  const handleCancel = async () => {
    if (!confirm("Cancel this booking? Seat will be released.")) return;
    setLoading(true);
    setErrorMsg(null);

    const { data, error } = await supabase.rpc("cancel_booking", {
      p_booking_id: booking.id,
    });

    if (error) {
      setErrorMsg(error.message);
    } else if (data) {
      onUpdated();
    }
    setLoading(false);
  };

  return (
    <div className="rounded-lg border bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-mono text-sm font-bold text-airline-navy">{booking.pnr_code}</p>
          <p className="text-sm text-gray-600">
            {flight.origin} → {flight.destination}
          </p>
        </div>
        <StatusBadge status={booking.status} />
      </div>

      <div className="mt-3 grid gap-2 text-sm text-gray-600 sm:grid-cols-2">
        <p>Flight: <span className="text-gray-900">{flight.flight_no}</span></p>
        <p>Seat: <span className="text-gray-900">{booking.seat?.seat_number ?? "—"}</span></p>
        <p>Depart: {formatFlightDate(flight.departs_at)} {formatFlightTime(flight.departs_at)}</p>
        <p>Total: <span className="font-medium text-airline-blue">{formatPrice(booking.total_price)}</span></p>
        {passenger && (
          <p className="sm:col-span-2">Passenger: {passenger.full_name}</p>
        )}
      </div>

      {errorMsg && (
        <p className="mt-2 text-xs text-red-600">{errorMsg}</p>
      )}

      {booking.status === "confirmed" && (
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            onClick={handleCancel}
            disabled={loading}
            className="rounded border border-red-300 px-3 py-1.5 text-xs text-red-700 hover:bg-red-50 disabled:opacity-50"
          >
            Cancel booking
          </button>
          <a
            href={`/bookings/${booking.id}/reschedule`}
            className="rounded border border-gray-300 px-3 py-1.5 text-xs text-gray-700 hover:bg-gray-50"
          >
            Reschedule
          </a>
        </div>
      )}
    </div>
  );
}
