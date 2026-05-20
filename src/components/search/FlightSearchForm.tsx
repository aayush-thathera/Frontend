"use client";

import { useRouter } from "next/navigation";
import { useFlightStore } from "@/store/useFlightStore";

const popularOrigins = ["New York", "London", "Paris", "Dubai", "Tokyo"];
const popularDests = ["London", "Paris", "Singapore", "Sydney", "Miami"];

export default function FlightSearchForm() {
  const router = useRouter();
  const { search, setSearch } = useFlightStore();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams({
      origin: search.origin,
      destination: search.destination,
      date: search.date,
    });
    router.push(`/flights?${params.toString()}`);
  };

  const today = new Date().toISOString().split("T")[0];

  return (
    <form onSubmit={handleSubmit} className="rounded-xl bg-white p-5 shadow-md">
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-600">From</label>
          <input
            list="origins"
            required
            value={search.origin}
            onChange={(e) => setSearch({ origin: e.target.value })}
            placeholder="Origin city"
            className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-airline-blue focus:outline-none"
          />
          <datalist id="origins">
            {popularOrigins.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-gray-600">To</label>
          <input
            list="destinations"
            required
            value={search.destination}
            onChange={(e) => setSearch({ destination: e.target.value })}
            placeholder="Destination"
            className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-airline-blue focus:outline-none"
          />
          <datalist id="destinations">
            {popularDests.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-gray-600">Date</label>
          <input
            type="date"
            required
            min={today}
            value={search.date}
            onChange={(e) => setSearch({ date: e.target.value })}
            className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-airline-blue focus:outline-none"
          />
        </div>
      </div>

      <button
        type="submit"
        className="mt-4 w-full rounded-lg bg-airline-blue py-2.5 text-sm font-semibold text-white hover:bg-blue-700 sm:w-auto sm:px-8"
      >
        Search flights
      </button>
    </form>
  );
}
