import { createServerSupabase } from "@/lib/supabase/server";
import { FlightCard } from "@/components/search/FlightCard";
import type { Flight } from "@/lib/types";
import Link from "next/link";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: { origin?: string; destination?: string; date?: string };
}

export default async function FlightsPage({ searchParams }: PageProps) {
  const { origin, destination, date } = searchParams;
  const supabase = await createServerSupabase();

  let query = supabase
    .from("flights")
    .select("*")
    .eq("status", "scheduled")
    .order("departs_at", { ascending: true });

  if (origin) query = query.ilike("origin", `%${origin}%`);
  if (destination) query = query.ilike("destination", `%${destination}%`);
  if (date) {
    const start = `${date}T00:00:00`;
    const end = `${date}T23:59:59`;
    query = query.gte("departs_at", start).lte("departs_at", end);
  }

  const { data: flights, error } = await query;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6">
        <Link href="/" className="text-sm text-airline-blue hover:underline">
          ← Back to search
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-airline-navy">Flight results</h1>
        {(origin || destination) && (
          <p className="text-sm text-gray-500">
            {origin ?? "Any"} → {destination ?? "Any"}
            {date && ` · ${date}`}
          </p>
        )}
      </div>

      {error && (
        <p className="rounded bg-red-50 p-4 text-sm text-red-700">
          Could not load flights. Check Supabase connection.
        </p>
      )}

      {!error && (!flights || flights.length === 0) && (
        <p className="text-gray-500 text-sm">No flights found for this search. Try different cities or dates.</p>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {(flights as Flight[] | null)?.map((f) => (
          <FlightCard key={f.id} flight={f} />
        ))}
      </div>
    </div>
  );
}
