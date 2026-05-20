import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Flight, Seat, SearchParams, PassengerFormData } from "@/lib/types";

interface FlightStore {
  search: SearchParams;
  selectedFlight: Flight | null;
  selectedSeat: Seat | null;
  passengerDraft: PassengerFormData | null;
  lastBookingPnr: string | null;

  setSearch: (s: Partial<SearchParams>) => void;
  selectFlight: (f: Flight | null) => void;
  selectSeat: (s: Seat | null) => void;
  setPassengerDraft: (p: PassengerFormData | null) => void;
  setLastPnr: (pnr: string | null) => void;
  clearBookingFlow: () => void;
}

export const useFlightStore = create<FlightStore>()(
  persist(
    (set) => ({
      search: { origin: "", destination: "", date: "" },
      selectedFlight: null,
      selectedSeat: null,
      passengerDraft: null,
      lastBookingPnr: null,

      setSearch: (s) =>
        set((state) => ({ search: { ...state.search, ...s } })),

      selectFlight: (f) => set({ selectedFlight: f }),

      selectSeat: (s) => set({ selectedSeat: s }),

      setPassengerDraft: (p) => set({ passengerDraft: p }),

      setLastPnr: (pnr) => set({ lastBookingPnr: pnr }),

      clearBookingFlow: () =>
        set({
          selectedFlight: null,
          selectedSeat: null,
          passengerDraft: null,
        }),
    }),
    {
      name: "flight-store",
      // only persist search + last pnr — NOT passport data
      partialize: (state) => ({
        search: state.search,
        lastBookingPnr: state.lastBookingPnr,
      }),
    }
  )
);
