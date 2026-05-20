import { create } from "zustand";
import { persist } from "zustand/middleware";

interface UserStore {
  email: string | null;
  displayName: string | null;
  setUser: (email: string | null, name?: string | null) => void;
  clear: () => void;
}

export const useUserStore = create<UserStore>()(
  persist(
    (set) => ({
      email: null,
      displayName: null,

      setUser: (email, name) =>
        set({ email, displayName: name ?? null }),

      clear: () => set({ email: null, displayName: null }),
    }),
    { name: "user-store" }
  )
);
