import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { SessionUser, UserRole } from "@/types";

/**
 * Session utilisateur locale — remplacée par le flux d'auth réel
 * (POST /auth/login) quand soma-backend sera branché.
 */
interface SessionState {
  user: SessionUser;
  locked: boolean;
  /** PIN de verrouillage rapide (poste partagé) — démo : '1234' */
  pin: string;
  setRole: (role: UserRole) => void;
  setPin: (pin: string) => void;
  lock: () => void;
  unlock: (pin: string) => boolean;
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set, get) => ({
      user: {
        name: "M. Alain NGUEMO",
        matricule: "CEN-2010-098",
        role: "CENSEUR",
        establishment: "Lycée Bilingue d'Application",
      },
      locked: false,
      pin: "1234",
      setRole: (role) => set((s) => ({ user: { ...s.user, role } })),
      setPin: (pin) => set({ pin }),
      lock: () => set({ locked: true }),
      unlock: (pin) => {
        if (pin === get().pin) {
          set({ locked: false });
          return true;
        }
        return false;
      },
    }),
    {
      name: "soma-session",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ user: s.user, pin: s.pin }),
    }
  )
);
