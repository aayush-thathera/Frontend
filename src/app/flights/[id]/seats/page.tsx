"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useSeatRealtime } from "@/hooks/useSeatRealtime";
import { useFlightStore } from "@/store/useFlightStore";
import SeatGrid from "@/components/seats/SeatGrid";
import type { Flight, Seat } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import { useAuth } from "@/hooks/useAuth";

export default function SeatsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { seats, loading: seatsLoading, err } = useSeatRealtime(id);
  const { selectedFlight, selectedSeat, selectFlight, selectSeat } = useFlightStore();
  const [flight, setFlight] = useState<Flight | null>(selectedFlight);
  const supabase = createClient();

  useEffect(() => {
    if (!id) return;
    if (selectedFlight?.id === id) return;

    supabase
      .from("flights")
      .select("*")
      .eq("id", id)
      .single()
      .then(({ data }) => {
        if (data) {
          setFlight(data as Flight);
          selectFlight(data as Flight);
        }
      });
  }, [id]);

  const seat = selectedSeat;
  const basePrice = flight?.base_price ?? 0;
  const total = seat ? basePrice + Number(seat.extra_fee) : 0;

  const goToCheckout = () => {
    if (!user) {
      router.push(`/login?redirect=/flights/${id}/seats`);
      return;
    }
    if (!seat) return;
    router.push(`/flights/${id}/checkout`);
  };

  if (authLoading || seatsLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-center text-gray-500">
        Loading seat map...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <Link href="/flights" className="text-sm text-airline-blue hover:underline">
        ← Results
      </Link>

      {flight && (
        <div className="mt-4 mb-6">
          <h1 className="text-xl font-bold text-airline-navy">
            {flight.flight_no}: {flight.origin} → {flight.destination}
          </h1>
          <p className="text-sm text-gray-500">Pick your seat — updates live</p>
        </div>
      )}

      {err && <p className="mb-4 text-sm text-red-600">{err}</p>}

      <div className="rounded-xl border bg-white p-4 sm:p-6">
        <SeatGrid
          seats={seats}
          selectedId={seat?.id ?? null}
          onSelect={(s: Seat) => selectSeat(s)}
        />
      </div>

      <div className="mt-6 sticky bottom-0 rounded-lg border bg-white p-4 shadow-lg">
        {seat ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm">
                Seat <strong>{seat.seat_number}</strong> ({seat.class})
              </p>
              <p className="text-lg font-bold text-airline-blue">{formatPrice(total)}</p>
            </div>
            <button
              onClick={goToCheckout}
              className="rounded-lg bg-airline-blue px-6 py-2 text-sm font-semibold text-white"
            >
              Continue
            </button>
          </div>
        ) : (
          <p className="text-sm text-gray-500">Select a seat to continue</p>
        )}
      </div>
    </div>
  );
}
