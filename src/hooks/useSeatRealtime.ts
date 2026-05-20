"use client";

import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Seat } from "@/lib/types";

export function useSeatRealtime(flightId: string | undefined) {
  const [seats, setSeats] = useState<Seat[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const supabase = createClient();

  const fetchSeats = useCallback(async () => {
    if (!flightId) return;
    setLoading(true);
    const { data, error } = await supabase
      .from("seats")
      .select("*")
      .eq("flight_id", flightId)
      .order("seat_number");

    if (error) {
      setErr(error.message);
    } else {
      setSeats((data as Seat[]) ?? []);
      setErr(null);
    }
    setLoading(false);
  }, [flightId]);

  useEffect(() => {
    fetchSeats();
  }, [fetchSeats]);

  useEffect(() => {
    if (!flightId) return;

    const channel = supabase
      .channel(`seats-${flightId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "seats",
          filter: `flight_id=eq.${flightId}`,
        },
        (payload) => {
          if (payload.eventType === "UPDATE") {
            const updated = payload.new as Seat;
            setSeats((prev) =>
              prev.map((s) => (s.id === updated.id ? updated : s))
            );
          } else if (payload.eventType === "INSERT") {
            setSeats((prev) => [...prev, payload.new as Seat]);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [flightId]);

  return { seats, loading, err, refetch: fetchSeats };
}
