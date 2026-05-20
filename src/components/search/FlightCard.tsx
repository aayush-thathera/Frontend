"use client";

import Link from "next/link";
import type { Flight } from "@/lib/types";
import { formatFlightTime, formatFlightDate, getDuration, formatPrice } from "@/lib/format";
import { useFlightStore } from "@/store/useFlightStore";

interface Props {
  flight: Flight;
}

export function FlightCard({ flight }: Props) {
  const selectFlight = useFlightStore((s) => s.selectFlight);

  return (
    <div className="rounded-lg border bg-white p-4 shadow-sm transition hover:shadow-md">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs text-gray-500">{flight.flight_no} · {flight.aircraft_type}</p>
          <p className="mt-1 text-lg font-semibold text-airline-navy">
            {flight.origin} → {flight.destination}
          </p>
          <p className="text-xs text-gray-500">{formatFlightDate(flight.departs_at)}</p>
        </div>
        <div className="text-right">
          <p className="text-xl font-bold text-airline-blue">{formatPrice(flight.base_price)}</p>
          <p className="text-xs text-gray-400">from</p>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-4 text-sm">
        <div>
          <p className="font-medium">{formatFlightTime(flight.departs_at)}</p>
          <p className="text-xs text-gray-500">depart</p>
        </div>
        <div className="flex-1 border-t border-dashed border-gray-300 relative">
          <span className="absolute left-1/2 -top-2.5 -translate-x-1/2 bg-white px-2 text-xs text-gray-400">
            {getDuration(flight.departs_at, flight.arrives_at)}
          </span>
        </div>
        <div className="text-right">
          <p className="font-medium">{formatFlightTime(flight.arrives_at)}</p>
          <p className="text-xs text-gray-500">arrive</p>
        </div>
      </div>

      <Link
        href={`/flights/${flight.id}/seats`}
        onClick={() => selectFlight(flight)}
        className="mt-4 block w-full rounded bg-airline-navy py-2 text-center text-sm font-medium text-white hover:bg-gray-800"
      >
        Select seats
      </Link>
    </div>
  );
}
