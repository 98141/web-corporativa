const PRESENTATION_LABELS = {
  "500_ml": "500 ml",
  "1_l": "1 L",
  "2_l": "2 L",
  galon: "Galón",
  garrafa_20_l: "Garrafa 20 L",
  sachet: "Sachet",
  doypack: "Doypack",
  barra: "Barra",
  otra: "Otra",
};

export function getQuoteRequestedItems(quote) {
  if (Array.isArray(quote?.project?.items) && quote.project.items.length) {
    return quote.project.items;
  }

  if (!quote?.project?.category) {
    return [];
  }

  return [
    {
      category: quote.project.category,
      products: quote.project.product ? [quote.project.product] : [],
    },
  ];
}

export function getQuotePresentationLabels(quote) {
  const project = quote?.project || {};
  if (Array.isArray(project.presentations) && project.presentations.length) {
    return project.presentations.map((value) =>
      value === "otra" && project.presentationOther
        ? `Otra: ${project.presentationOther}`
        : PRESENTATION_LABELS[value] || value
    );
  }

  return project.presentation ? [project.presentation] : [];
}

export function getQuoteItemsSummary(quote) {
  const items = getQuoteRequestedItems(quote);
  const first = items[0]?.category?.name || "Sin categoría";
  return {
    label: items.length > 1 ? `${first} +${items.length - 1} más` : first,
    detail: items
      .map((item) => {
        const category = item.category?.name || "Sin categoría";
        const products = (item.products || [])
          .map((product) => product?.name)
          .filter(Boolean);
        return products.length
          ? `${category}: ${products.join(", ")}`
          : `${category}: sin producto específico`;
      })
      .join(" | "),
  };
}
