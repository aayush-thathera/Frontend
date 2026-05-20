import FlightSearchForm from "@/components/search/FlightSearchForm";

export default function HomePage() {
  return (
    <div>
      {/* hero */}
      <section className="bg-gradient-to-br from-airline-navy to-airline-blue px-4 py-12 text-white">
        <div className="mx-auto max-w-6xl">
          <h1 className="text-3xl font-bold sm:text-4xl">Find your next flight</h1>
          <p className="mt-2 max-w-lg text-sm text-white/80">
            Search routes, pick a seat, and manage bookings — works offline as a PWA too.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 -mt-8 pb-12">
        <FlightSearchForm />

        <div className="mt-10 grid gap-4 sm:grid-cols-3 text-sm text-gray-600">
          <div className="rounded-lg border bg-white p-4">
            <p className="font-medium text-airline-navy">Live seats</p>
            <p className="mt-1 text-xs">Realtime seat map updates when others book</p>
          </div>
          <div className="rounded-lg border bg-white p-4">
            <p className="font-medium text-airline-navy">Easy reschedule</p>
            <p className="mt-1 text-xs">Move to another flight if plans change</p>
          </div>
          <div className="rounded-lg border bg-white p-4">
            <p className="font-medium text-airline-navy">PNR tracking</p>
            <p className="mt-1 text-xs">Every booking gets a unique reference code</p>
          </div>
        </div>
      </section>
    </div>
  );
}
