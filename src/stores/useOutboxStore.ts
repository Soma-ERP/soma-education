import { create } from "zustand";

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
  /** Retourne le nombre d'entrées vidées (simule la sync réussie). */
  flush: () => number;
}

export const useOutboxStore = create<OutboxState>()((set, get) => ({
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
  flush: () => {
    const count = get().pending.length;
    if (count > 0) set({ pending: [] });
    return count;
  },
}));
