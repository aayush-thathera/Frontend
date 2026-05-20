import { format, formatDuration, intervalToDuration, parseISO } from "date-fns";

export function formatFlightTime(iso: string) {
  return format(parseISO(iso), "HH:mm");
}

export function formatFlightDate(iso: string) {
  return format(parseISO(iso), "MMM d, yyyy");
}

export function getDuration(departs: string, arrives: string) {
  const start = parseISO(departs);
  const end = parseISO(arrives);
  const dur = intervalToDuration({ start, end });
  const hours = (dur.hours ?? 0) + (dur.days ?? 0) * 24;
  const mins = dur.minutes ?? 0;
  if (hours === 0) return `${mins}m`;
  return `${hours}h ${mins}m`;
}

export function formatPrice(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}
