const QUOTE_SEQUENCE = [
  "nueva",
  "contactada",
  "en_analisis",
  "cotizacion_enviada",
  "en_negociacion",
  "aprobada",
];

const TERMINAL_STATUSES = new Set(["aprobada", "rechazada", "cerrada"]);

function getValidTransitions(currentStatus) {
  if (TERMINAL_STATUSES.has(currentStatus)) {
    return [];
  }

  const currentIndex = QUOTE_SEQUENCE.indexOf(currentStatus);
  if (currentIndex === -1) {
    return [];
  }

  const next = QUOTE_SEQUENCE[currentIndex + 1];
  const transitions = next ? [next] : [];

  if (!transitions.includes("rechazada")) {
    transitions.push("rechazada");
  }
  if (!transitions.includes("cerrada")) {
    transitions.push("cerrada");
  }

  return transitions;
}

function canTransition(currentStatus, requestedStatus) {
  return getValidTransitions(currentStatus).includes(requestedStatus);
}

function isTerminalStatus(status) {
  return TERMINAL_STATUSES.has(status);
}

module.exports = {
  QUOTE_SEQUENCE,
  TERMINAL_STATUSES: [...TERMINAL_STATUSES],
  getValidTransitions,
  canTransition,
  isTerminalStatus,
};
