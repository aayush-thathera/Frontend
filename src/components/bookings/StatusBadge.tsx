import type { BookingStatus } from "@/lib/types";

const styles: Record<BookingStatus, string> = {
  confirmed: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-700",
  rescheduled: "bg-amber-100 text-amber-800",
  pending: "bg-gray-100 text-gray-600",
};

export function StatusBadge({ status }: { status: BookingStatus }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${styles[status]}`}>
      {status}
    </span>
  );
}
