"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import BookingCard from "@/components/bookings/BookingCard";
import type { Booking, Flight, Seat, Passenger } from "@/lib/types";

type BookingWithRelations = Booking & {
  flight: Flight;
  seat: Seat;
  passengers: Passenger[];
};

export default function BookingsPage() {
  const { user, loading: authLoading } = useAuth();
  const [bookings, setBookings] = useState<BookingWithRelations[]>([]);
  const [loadErr, setLoadErr] = useState<string | null>(null);
  const [fetching, setFetching] = useState(true);
  const supabase = createClient();

  const loadBookings = useCallback(async () => {
    if (!user) return;
    setFetching(true);
    const { data, error } = await supabase
      .from("bookings")
      .select(`
        *,
        flight:flights(*),
        seat:seats(*),
        passengers(*)
      `)
      .eq("user_id", user.id)
      .order("booked_at", { ascending: false });

    if (error) {
      setLoadErr(error.message);
    } else {
      setBookings((data as unknown as BookingWithRelations[]) ?? []);
      setLoadErr(null);
    }
    setFetching(false);
  }, [user]);

  useEffect(() => {
    if (user) loadBookings();
    else setFetching(false);
  }, [user, loadBookings]);

  if (authLoading) {
    return <p className="p-8 text-center text-gray-500">Loading...</p>;
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <p className="text-gray-600">Sign in to see your bookings</p>
        <Link href="/login?redirect=/bookings" className="mt-4 inline-block text-airline-blue underline">
          Sign in
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-bold text-airline-navy">My bookings</h1>

      {loadErr && <p className="mt-4 text-sm text-red-600">{loadErr}</p>}

      {fetching && <p className="mt-6 text-sm text-gray-500">Loading bookings...</p>}

      {!fetching && bookings.length === 0 && (
        <p className="mt-6 text-sm text-gray-500">No bookings yet.</p>
      )}

      <div className="mt-6 space-y-4">
        {bookings.map((b) => (
          <BookingCard key={b.id} booking={b} onUpdated={loadBookings} />
        ))}
      </div>
    </div>
  );
}
