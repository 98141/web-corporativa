export const TERMINAL_QUOTE_STATUSES = ["aprobada", "rechazada", "cerrada"];

export function isTerminalQuoteStatus(status) {
  return TERMINAL_QUOTE_STATUSES.includes(status);
}

export function getQuoteTransitions(quote) {
  return Array.isArray(quote?.validTransitions)
    ? quote.validTransitions
    : [];
}
