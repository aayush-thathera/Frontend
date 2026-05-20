"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";

const links = [
  { href: "/", label: "Search" },
  { href: "/bookings", label: "My Bookings" },
];

export default function Header() {
  const pathname = usePathname();
  const { user, signOut } = useAuth();

  return (
    <header className="bg-airline-navy text-white shadow-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-xl font-bold tracking-tight">SkyRoute</span>
          <span className="hidden text-xs text-airline-sky sm:inline">Flight Booking</span>
        </Link>

        <nav className="flex items-center gap-4 text-sm">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={
                pathname === l.href
                  ? "font-semibold text-airline-accent"
                  : "text-white/80 hover:text-white"
              }
            >
              {l.label}
            </Link>
          ))}

          {user ? (
            <div className="flex items-center gap-3">
              <span className="hidden text-white/70 sm:inline text-xs truncate max-w-[140px]">
                {user.email}
              </span>
              <button
                onClick={() => signOut()}
                className="rounded bg-white/10 px-3 py-1 text-xs hover:bg-white/20"
              >
                Sign out
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="rounded bg-airline-blue px-3 py-1.5 text-xs font-medium hover:bg-blue-600"
            >
              Sign in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
