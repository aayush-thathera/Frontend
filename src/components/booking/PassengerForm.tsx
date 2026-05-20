"use client";

import { useState } from "react";
import type { PassengerFormData } from "@/lib/types";

interface Props {
  initial?: PassengerFormData | null;
  onSubmit: (data: PassengerFormData) => void;
  loading?: boolean;
}

export default function PassengerForm({ initial, onSubmit, loading }: Props) {
  const [fullName, setFullName] = useState(initial?.fullName ?? "");
  const [passportNo, setPassportNo] = useState(initial?.passportNo ?? "");
  const [nationality, setNationality] = useState(initial?.nationality ?? "");
  const [dob, setDob] = useState(initial?.dob ?? "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ fullName, passportNo, nationality, dob });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">Full name</label>
        <input
          required
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          className="w-full rounded border px-3 py-2 text-sm"
          placeholder="As on passport"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Passport number</label>
          <input
            required
            value={passportNo}
            onChange={(e) => setPassportNo(e.target.value)}
            className="w-full rounded border px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Nationality</label>
          <input
            required
            value={nationality}
            onChange={(e) => setNationality(e.target.value)}
            className="w-full rounded border px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">Date of birth</label>
        <input
          type="date"
          required
          value={dob}
          onChange={(e) => setDob(e.target.value)}
          className="w-full rounded border px-3 py-2 text-sm"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-lg bg-airline-blue py-2.5 text-sm font-semibold text-white disabled:opacity-50"
      >
        {loading ? "Processing..." : "Confirm booking"}
      </button>
    </form>
  );
}
