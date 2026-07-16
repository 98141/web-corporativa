export const QUOTE_STATUSES = [
  "nueva",
  "contactada",
  "en_analisis",
  "cotizacion_enviada",
  "en_negociacion",
  "aprobada",
  "rechazada",
  "cerrada",
];

export const QUOTE_STATUS_LABELS = {
  nueva: "Nueva",
  contactada: "Contactada",
  en_analisis: "En análisis",
  cotizacion_enviada: "Cotización enviada",
  en_negociacion: "En negociación",
  aprobada: "Aprobada",
  rechazada: "Rechazada",
  cerrada: "Cerrada / cancelada",
};

export const FORMULA_LABELS = {
  propia: "Fórmula propia",
  estandar_naisad: "Fórmula estándar Naisad",
};

export function getStatusBadgeClass(status) {
  switch (status) {
    case "nueva":
      return "quote-badge quote-badge--info";
    case "contactada":
    case "en_analisis":
      return "quote-badge quote-badge--warning";
    case "cotizacion_enviada":
    case "en_negociacion":
      return "quote-badge quote-badge--secondary";
    case "aprobada":
      return "quote-badge quote-badge--success";
    case "rechazada":
    case "cerrada":
      return "quote-badge quote-badge--gray";
    default:
      return "quote-badge";
  }
}

export function formatQuoteDate(value) {
  if (!value) return "—";
  return new Date(value).toLocaleString("es-CO", {
    dateStyle: "short",
    timeStyle: "short",
  });
}
