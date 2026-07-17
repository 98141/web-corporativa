const PRESENTATIONS = [
  { value: "500_ml", label: "500 ml" },
  { value: "1_l", label: "1 L" },
  { value: "2_l", label: "2 L" },
  { value: "galon", label: "Galón" },
  { value: "garrafa_20_l", label: "Garrafa 20 L" },
  { value: "sachet", label: "Sachet" },
  { value: "doypack", label: "Doypack" },
  { value: "barra", label: "Barra" },
  { value: "otra", label: "Otra" },
];

const PRESENTATION_VALUES = PRESENTATIONS.map((item) => item.value);

function getPresentationLabel(value) {
  return PRESENTATIONS.find((item) => item.value === value)?.label || value;
}

module.exports = {
  PRESENTATIONS,
  PRESENTATION_VALUES,
  getPresentationLabel,
};
