"use client";

import type { Seat, SeatClass } from "@/lib/types";
import { formatPrice } from "@/lib/format";

interface Props {
  seats: Seat[];
  selectedId: string | null;
  onSelect: (seat: Seat) => void;
}

const classOrder: SeatClass[] = ["first", "business", "economy"];
const classLabels: Record<SeatClass, string> = {
  first: "First Class",
  business: "Business",
  economy: "Economy",
};

function groupByClass(seats: Seat[]) {
  const map: Record<SeatClass, Seat[]> = { economy: [], business: [], first: [] };
  seats.forEach((s) => map[s.class].push(s));
  return map;
}

// row number from seat like "12A"
function getRow(seatNum: string) {
  return parseInt(seatNum.replace(/[A-Z]/gi, ""), 10);
}

export default function SeatGrid({ seats, selectedId, onSelect }: Props) {
  const grouped = groupByClass(seats);

  return (
    <div className="space-y-8">
      {classOrder.map((cls) => {
        const classSeats = grouped[cls];
        if (classSeats.length === 0) return null;

        const rows = Array.from(
          new Set(classSeats.map((s) => getRow(s.seat_number)))
        ).sort((a, b) => a - b);

        return (
          <section key={cls}>
            <h3 className="mb-3 text-sm font-semibold text-airline-navy border-b pb-1">
              {classLabels[cls]}
            </h3>
            <div className="overflow-x-auto">
              <div className="inline-block min-w-full">
                {rows.map((row) => {
                  const rowSeats = classSeats
                    .filter((s) => getRow(s.seat_number) === row)
                    .sort((a, b) => a.seat_number.localeCompare(b.seat_number));

                  return (
                    <div key={row} className="mb-2 flex items-center gap-1">
                      <span className="w-6 text-xs text-gray-400 text-right">{row}</span>
                      <div className="flex gap-1 flex-wrap">
                        {rowSeats.map((seat) => {
                          const taken = !seat.is_available;
                          const isSelected = seat.id === selectedId;
                          return (
                            <button
                              key={seat.id}
                              type="button"
                              disabled={taken}
                              onClick={() => onSelect(seat)}
                              title={
                                taken
                                  ? "Taken"
                                  : `${seat.seat_number} +${formatPrice(seat.extra_fee)}`
                              }
                              className={`
                                h-9 w-9 rounded text-xs font-medium transition
                                ${taken ? "bg-gray-200 text-gray-400 cursor-not-allowed" : ""}
                                ${!taken && !isSelected ? "bg-airline-sky text-airline-navy hover:bg-blue-200" : ""}
                                ${isSelected ? "bg-airline-blue text-white ring-2 ring-airline-accent" : ""}
                              `}
                            >
                              {seat.seat_number.replace(/^\d+/, "")}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        );
      })}

      <div className="flex flex-wrap gap-4 text-xs text-gray-500 pt-2">
        <span className="flex items-center gap-1">
          <span className="h-4 w-4 rounded bg-airline-sky" /> Available
        </span>
        <span className="flex items-center gap-1">
          <span className="h-4 w-4 rounded bg-gray-200" /> Occupied
        </span>
        <span className="flex items-center gap-1">
          <span className="h-4 w-4 rounded bg-airline-blue" /> Selected
        </span>
      </div>
    </div>
  );
}
