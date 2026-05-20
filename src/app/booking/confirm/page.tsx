"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";

function ConfirmContent() {
  const params = useSearchParams();
  const pnr = params.get("pnr");
  const bookingId = params.get("id");

  return (
    <div className="mx-auto max-w-md px-4 py-16 text-center">
      <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-2xl">
        ✓
      </div>
      <h1 className="text-2xl font-bold text-airline-navy">Booking confirmed</h1>
      <p className="mt-2 text-sm text-gray-500">Save your PNR for check-in</p>

      {pnr && (
        <p className="mt-6 font-mono text-3xl font-bold tracking-widest text-airline-blue">
          {pnr}
        </p>
      )}

      {bookingId && (
        <p className="mt-2 text-xs text-gray-400">Ref: {bookingId.slice(0, 8)}...</p>
      )}

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link
          href="/bookings"
          className="rounded-lg bg-airline-blue px-6 py-2 text-sm font-medium text-white"
        >
          My bookings
        </Link>
        <Link
          href="/"
          className="rounded-lg border px-6 py-2 text-sm text-gray-700"
        >
          Search more flights
        </Link>
      </div>
    </div>
  );
}

export default function ConfirmPage() {
  return (
    <Suspense fallback={<p className="p-8 text-center">Loading...</p>}>
      <ConfirmContent />
    </Suspense>
  );
}
