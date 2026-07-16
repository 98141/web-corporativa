/** Set fijo de iconos para etapas del proceso (admin). */
export const PROCESS_ICONS = [
  { id: "idea", label: "Idea" },
  { id: "search", label: "Análisis" },
  { id: "flask", label: "Fórmula" },
  { id: "package", label: "Empaque" },
  { id: "document", label: "Cotización" },
  { id: "check", label: "Aprobación" },
  { id: "factory", label: "Fabricación" },
  { id: "truck", label: "Entrega" },
  { id: "shield", label: "Calidad" },
  { id: "users", label: "Equipo" },
  { id: "leaf", label: "Sostenibilidad" },
  { id: "star", label: "Destacado" },
];

export function getProcessIconLabel(id) {
  return PROCESS_ICONS.find((item) => item.id === id)?.label || id || "Sin icono";
}
