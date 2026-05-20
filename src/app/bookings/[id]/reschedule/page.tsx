"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useSeatRealtime } from "@/hooks/useSeatRealtime";
import SeatGrid from "@/components/seats/SeatGrid";
import type { Flight, Seat } from "@/lib/types";

export default function ReschedulePage() {
  const { id: bookingId } = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const supabase = createClient();

  const [flights, setFlights] = useState<Flight[]>([]);
  const [pickedFlight, setPickedFlight] = useState<Flight | null>(null);
  const [pickedSeat, setPickedSeat] = useState<Seat | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [msg, setMsg] = useState("");

  const { seats, loading: seatsLoading } = useSeatRealtime(pickedFlight?.id);

  useEffect(() => {
    supabase
      .from("flights")
      .select("*")
      .eq("status", "scheduled")
      .gte("departs_at", new Date().toISOString())
      .order("departs_at")
      .limit(20)
      .then(({ data }) => setFlights((data as Flight[]) ?? []));
  }, []);

  const submitReschedule = async () => {
    if (!pickedFlight || !pickedSeat || !user) return;
    setStatus("loading");
    setMsg("");

    const { error } = await supabase.rpc("reschedule_booking", {
      p_booking_id: bookingId,
      p_new_flight_id: pickedFlight.id,
      p_new_seat_id: pickedSeat.id,
      p_fee: 50,
    });

    if (error) {
      setStatus("error");
      setMsg(error.message);
    } else {
      router.push("/bookings");
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <Link href="/bookings" className="text-sm text-airline-blue hover:underline">
        ← My bookings
      </Link>
      <h1 className="mt-4 text-xl font-bold text-airline-navy">Reschedule flight</h1>
      <p className="text-sm text-gray-500">$50 change fee applies</p>

      <div className="mt-6">
        <label className="text-xs font-medium text-gray-600">New flight</label>
        <select
          className="mt-1 w-full rounded border px-3 py-2 text-sm"
          value={pickedFlight?.id ?? ""}
          onChange={(e) => {
            const f = flights.find((x) => x.id === e.target.value);
            setPickedFlight(f ?? null);
            setPickedSeat(null);
          }}
        >
          <option value="">Select a flight</option>
          {flights.map((f) => (
            <option key={f.id} value={f.id}>
              {f.flight_no} — {f.origin} → {f.destination}
            </option>
          ))}
        </select>
      </div>

      {pickedFlight && (
        <div className="mt-6 rounded-xl border bg-white p-4">
          {seatsLoading ? (
            <p className="text-sm text-gray-500">Loading seats...</p>
          ) : (
            <SeatGrid
              seats={seats}
              selectedId={pickedSeat?.id ?? null}
              onSelect={setPickedSeat}
            />
          )}
        </div>
      )}

      {msg && <p className="mt-4 text-sm text-red-600">{msg}</p>}

      <button
        disabled={!pickedSeat || status === "loading"}
        onClick={submitReschedule}
        className="mt-6 rounded-lg bg-airline-blue px-6 py-2 text-sm text-white disabled:opacity-50"
      >
        {status === "loading" ? "Saving..." : "Confirm reschedule"}
      </button>
    </div>
  );
}
