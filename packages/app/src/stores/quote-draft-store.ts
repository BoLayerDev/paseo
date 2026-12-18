import { create } from "zustand";

/** A selection waiting for its note. The composer that owns the agent turns it into an attachment. */
export interface PendingQuote {
  quote: string;
  start?: number;
  end?: number;
}

interface QuoteDraftState {
  pendingByAgent: Record<string, PendingQuote | undefined>;
  open: (agentId: string, quote: PendingQuote) => void;
  close: (agentId: string) => void;
}

export const useQuoteDraftStore = create<QuoteDraftState>()((set) => ({
  pendingByAgent: {},
  open: (agentId, quote) =>
    set((state) => ({ pendingByAgent: { ...state.pendingByAgent, [agentId]: quote } })),
  close: (agentId) =>
    set((state) => {
      const { [agentId]: _removed, ...rest } = state.pendingByAgent;
      return { pendingByAgent: rest };
    }),
}));
