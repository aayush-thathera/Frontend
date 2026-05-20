import Link from "next/link";

export default function OfflinePage() {
  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center">
      <h1 className="text-2xl font-bold text-airline-navy">You&apos;re offline</h1>
      <p className="mt-3 text-sm text-gray-500">
        SkyRoute needs a connection to search flights and book seats.
        Previously viewed pages may still be available.
      </p>
      <Link
        href="/"
        className="mt-8 inline-block rounded-lg bg-airline-blue px-6 py-2 text-sm text-white"
      >
        Try again
      </Link>
    </div>
  );
}
