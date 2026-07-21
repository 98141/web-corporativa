import { useMemo, useState } from "react";

function MultiProductSelector({
  categories,
  selectedItems,
  productsByCategory,
  loadingCategories,
  expandedCategories,
  error,
  fieldRef,
  onToggleCategory,
  onToggleProduct,
  onToggleExpanded,
  onToggleAll,
}) {
  const [searches, setSearches] = useState({});
  const selectedCategoryIds = Object.keys(selectedItems);
  const allSelected =
    categories.length > 0 && selectedCategoryIds.length === categories.length;

  const productMaps = useMemo(() => {
    const maps = {};
    Object.entries(productsByCategory).forEach(([categoryId, products]) => {
      maps[categoryId] = new Map(
        products.map((product) => [product._id, product.name])
      );
    });
    return maps;
  }, [productsByCategory]);

  function handleCardKeyDown(event, category, selected) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onToggleCategory(category, !selected);
    }
  }

  function handleProductKeyDown(event, category, product, checked) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onToggleProduct(category, product, !checked);
    }
  }

  return (
    <fieldset
      className="quote-selector"
      ref={fieldRef}
      aria-describedby={error ? "quote-selector-error" : undefined}
    >
      <div className="quote-selector__heading">
        <div>
          <legend>Categorías y productos de interés *</legend>
          <p>
            Selecciona una o varias categorías. Los productos son opcionales.
          </p>
        </div>
        <button
          type="button"
          className="quote-selector__all"
          onClick={() => onToggleAll(!allSelected)}
        >
          {allSelected ? "Quitar selección" : "Seleccionar todas las categorías"}
        </button>
      </div>

      {selectedCategoryIds.length ? (
        <div className="quote-selector__summary" aria-label="Selección actual">
          {selectedCategoryIds.map((categoryId) => {
            const category = categories.find((item) => item._id === categoryId);
            if (!category) return null;
            const productNames = (selectedItems[categoryId] || [])
              .map((productId) => productMaps[categoryId]?.get(productId))
              .filter(Boolean);
            return (
              <button
                key={categoryId}
                type="button"
                className="quote-selector__summary-chip"
                title="Quitar categoría y sus productos"
                onClick={() => onToggleCategory(category, false)}
              >
                <strong>{category.name}</strong>
                {productNames.length ? `: ${productNames.join(", ")}` : ""}
                <span aria-hidden="true">×</span>
              </button>
            );
          })}
        </div>
      ) : null}

      <div className="quote-selector__categories">
        {categories.map((category) => {
          const selectedProducts = selectedItems[category._id] || [];
          const selected = Object.hasOwn(selectedItems, category._id);
          const expanded = expandedCategories.includes(category._id);
          const products = productsByCategory[category._id] || [];
          const search = searches[category._id] || "";
          const normalizedSearch = search.trim().toLocaleLowerCase("es");
          const filteredProducts = normalizedSearch
            ? products.filter((product) =>
                product.name.toLocaleLowerCase("es").includes(normalizedSearch)
              )
            : products;

          return (
            <article
              key={category._id}
              className={`quote-selector__category ${
                selected ? "is-selected" : ""
              }`}
            >
              <div
                className="quote-selector__category-row"
                role="checkbox"
                aria-checked={selected}
                aria-label={category.name}
                tabIndex={0}
                onClick={() => onToggleCategory(category, !selected)}
                onKeyDown={(event) => handleCardKeyDown(event, category, selected)}
              >
                <span className="quote-selector__checkbox" aria-hidden="true">
                  <input type="checkbox" checked={selected} tabIndex={-1} readOnly />
                </span>
                <span className="quote-selector__name">{category.name}</span>
                <span className="quote-selector__count">
                  {selectedProducts.length} seleccionado
                  {selectedProducts.length === 1 ? "" : "s"}
                </span>
                <button
                  type="button"
                  className="quote-selector__expand"
                  aria-expanded={expanded}
                  aria-label={`${expanded ? "Cerrar" : "Ver"} productos de ${
                    category.name
                  }`}
                  onClick={(event) => {
                    event.stopPropagation();
                    onToggleExpanded(category);
                  }}
                >
                  {expanded ? "−" : "+"}
                </button>
              </div>

              {expanded ? (
                <div className="quote-selector__products">
                  <input
                    type="search"
                    value={search}
                    placeholder={`Buscar en ${category.name}`}
                    aria-label={`Buscar productos de ${category.name}`}
                    onChange={(event) =>
                      setSearches((current) => ({
                        ...current,
                        [category._id]: event.target.value,
                      }))
                    }
                  />
                  <div className="quote-selector__product-list">
                    {loadingCategories.includes(category._id) ? (
                      <p>Cargando productos…</p>
                    ) : filteredProducts.length ? (
                      filteredProducts.map((product) => {
                        const checked = selectedProducts.includes(product._id);
                        return (
                          <div
                            key={product._id}
                            className={`quote-selector__product ${
                              checked ? "is-selected" : ""
                            }`}
                            role="checkbox"
                            aria-checked={checked}
                            aria-label={product.name}
                            tabIndex={0}
                            onClick={() =>
                              onToggleProduct(category, product, !checked)
                            }
                            onKeyDown={(event) =>
                              handleProductKeyDown(event, category, product, checked)
                            }
                          >
                            <span
                              className="quote-selector__checkbox"
                              aria-hidden="true"
                            >
                              <input type="checkbox" checked={checked} tabIndex={-1} readOnly />
                            </span>
                            <span>{product.name}</span>
                          </div>
                        );
                      })
                    ) : (
                      <p>
                        {products.length
                          ? "No hay productos que coincidan con la búsqueda."
                          : "Esta categoría no tiene productos publicados."}
                      </p>
                    )}
                  </div>
                </div>
              ) : null}
            </article>
          );
        })}
      </div>

      {error ? (
        <span id="quote-selector-error" className="ui-field__error">
          {error}
        </span>
      ) : null}
    </fieldset>
  );
}

export default MultiProductSelector;
