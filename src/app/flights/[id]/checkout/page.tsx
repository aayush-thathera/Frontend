"use client";

import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useFlightStore } from "@/store/useFlightStore";
import PassengerForm from "@/components/booking/PassengerForm";
import { formatPrice } from "@/lib/format";
import type { PassengerFormData } from "@/lib/types";
import { useAuth } from "@/hooks/useAuth";

export default function CheckoutPage() {
  const { id: flightId } = useParams<{ id: string }>();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { selectedFlight, selectedSeat, setPassengerDraft, setLastPnr, clearBookingFlow } =
    useFlightStore();
  const [submitting, setSubmitting] = useState(false);
  const [bookError, setBookError] = useState<string | null>(null);
  const supabase = createClient();

  const flight = selectedFlight;
  const seat = selectedSeat;
  const total =
    flight && seat ? Number(flight.base_price) + Number(seat.extra_fee) : 0;

  const handleBook = async (passenger: PassengerFormData) => {
    if (!flight || !seat || !user) return;
    setSubmitting(true);
    setBookError(null);
    // keep in memory only for this session — not localStorage
    setPassengerDraft(passenger);

    const { data, error } = await supabase.rpc("reserve_seat_and_book", {
      p_flight_id: flightId,
      p_seat_id: seat.id,
      p_total_price: total,
      p_passenger_name: passenger.fullName,
      p_passport_no: passenger.passportNo,
      p_nationality: passenger.nationality,
      p_dob: passenger.dob,
    });

    setSubmitting(false);

    if (error) {
      setBookError(error.message);
      return;
    }

    const result = data as { booking_id: string; pnr_code: string };
    setLastPnr(result.pnr_code);
    clearBookingFlow();
    router.push(`/booking/confirm?pnr=${result.pnr_code}&id=${result.booking_id}`);
  };

  if (authLoading) {
    return <p className="p-8 text-center text-gray-500">Loading...</p>;
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-12 text-center">
        <p className="mb-4">Sign in to complete booking</p>
        <Link href={`/login?redirect=/flights/${flightId}/checkout`} className="text-airline-blue underline">
          Go to login
        </Link>
      </div>
    );
  }

  if (!seat || !flight) {
    return (
      <div className="mx-auto max-w-md px-4 py-12 text-center">
        <p className="text-gray-500">No seat selected.</p>
        <Link href={`/flights/${flightId}/seats`} className="mt-2 inline-block text-airline-blue">
          Back to seats
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-8">
      <h1 className="text-xl font-bold text-airline-navy">Passenger details</h1>

      <div className="mt-4 rounded-lg border bg-airline-sky/40 p-4 text-sm">
        <p>{flight.origin} → {flight.destination}</p>
        <p>Seat {seat.seat_number} · {formatPrice(total)}</p>
      </div>

      {bookError && (
        <p className="mt-4 rounded bg-red-50 p-3 text-sm text-red-700">{bookError}</p>
      )}

      <div className="mt-6 rounded-xl border bg-white p-5">
        <PassengerForm onSubmit={handleBook} loading={submitting} />
      </div>
    </div>
  );
}
