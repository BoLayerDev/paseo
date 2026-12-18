import { createContext, useContext } from "react";

/** A selection the user made in an agent message, ready to become a quoted reply. */
export interface QuoteSelection {
  quote: string;
  start?: number;
  end?: number;
}

export interface QuoteSelectionHandler {
  onQuote: (selection: QuoteSelection) => void;
}

const QuoteSelectionContext = createContext<QuoteSelectionHandler | null>(null);

export const QuoteSelectionProvider = QuoteSelectionContext.Provider;

/** The quote action for the transcript this component sits in, or null when it has none. */
export function useQuoteSelection(): QuoteSelectionHandler | null {
  return useContext(QuoteSelectionContext);
}
