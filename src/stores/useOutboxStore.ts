import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

/**
 * Outbox locale : écritures faites hors-ligne en attente de synchronisation
 * (POST /sync/push côté backend). Chaque entrée porte une idempotencyKey
 * garantissant l'absence de doublons à la rejouée.
 */
export interface OutboxEntry {
  idempotencyKey: string;
  entity: string;
  action: string;
  summary: string;
  queuedAt: string;
}

interface OutboxState {
  pending: OutboxEntry[];
  enqueue: (entry: Omit<OutboxEntry, "idempotencyKey" | "queuedAt">) => void;
  acknowledge: (idempotencyKeys: string[]) => void;
  /** Retourne zéro tant que le backend n'a pas accusé réception des entrées. */
  flush: () => number;
}

export const useOutboxStore = create<OutboxState>()(
  persist(
    (set) => ({
      pending: [],
      enqueue: (entry) =>
        set((s) => ({
          pending: [
            {
              ...entry,
              idempotencyKey: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
              queuedAt: new Date().toISOString(),
            },
            ...s.pending,
          ],
        })),
      acknowledge: (idempotencyKeys) =>
        set((s) => ({
          pending: s.pending.filter((entry) => !idempotencyKeys.includes(entry.idempotencyKey)),
        })),
      flush: () => 0,
    }),
    {
      name: "soma-outbox",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ pending: s.pending }),
    }
  )
);
