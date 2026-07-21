import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Seo from "../../components/seo/Seo";
import { ProductCard } from "../../components/catalog/CatalogMedia";
import {
  CatalogEmpty,
  CatalogError,
  CatalogSkeleton,
} from "../../components/catalog/CatalogStates";
import { getErrorMessage } from "../../services/api";
import {
  listPublicCategoriesRequest,
  listPublicProductsRequest,
} from "../../services/catalog.public.service";
import "./catalogPublic.css";
import "../../components/catalog/CatalogMedia.css";
import "../../components/catalog/CatalogStates.css";

function CategoryProductsPage() {
  const { categoria } = useParams();
  const [category, setCategory] = useState(null);
  const [products, setProducts] = useState([]);
  const [tag, setTag] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    setNotFound(false);

    try {
      const categoriesResponse = await listPublicCategoriesRequest();
      const match = (categoriesResponse.data || []).find(
        (item) => item.slug === categoria
      );

      if (!match) {
        setCategory(null);
        setProducts([]);
        setNotFound(true);
        return;
      }

      setCategory(match);
      const productsResponse = await listPublicProductsRequest({
        category: match.slug,
      });
      setProducts(productsResponse.data || []);
    } catch (err) {
      setError(getErrorMessage(err, "No fue posible cargar la categoría"));
    } finally {
      setLoading(false);
    }
  }, [categoria]);

  useEffect(() => {
    setTag("");
    load();
  }, [load]);

  const tags = useMemo(() => {
    const set = new Set();
    products.forEach((product) => {
      (product.tags || []).forEach((item) => set.add(item));
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, "es"));
  }, [products]);

  const filtered = useMemo(() => {
    if (!tag) {
      return products;
    }
    return products.filter((product) => (product.tags || []).includes(tag));
  }, [products, tag]);

  if (!loading && notFound) {
    return (
      <div className="catalog-page">
        <Seo
          title="Categoría no encontrada"
          path={`/productos/${categoria}`}
          noIndex
        />
        <section className="catalog-page__hero">
          <div className="container">
            <h1>Categoría no disponible</h1>
            <p>
              Esta categoría no existe o no está activa. Explora el catálogo
              completo para continuar.
            </p>
          </div>
        </section>
        <section className="catalog-page__section">
          <div className="container">
            <CatalogEmpty>
              <p>
                <Link to="/productos">Volver a productos</Link>
              </p>
            </CatalogEmpty>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="catalog-page">
      <Seo
        title={category?.seo?.title || category?.name || "Productos"}
        description={
          category?.seo?.description ||
          category?.description ||
          "Productos de maquila Industrias Naisad."
        }
        path={`/productos/${categoria}`}
        image={category?.image || ""}
      />

      <section className="catalog-page__hero">
        <div className="container">
          <nav className="catalog-page__breadcrumb" aria-label="Miga de pan">
            <Link to="/productos">Productos</Link>
            <span>/</span>
            <span>{category?.name || "…"}</span>
          </nav>
          <h1>{category?.name || "Categoría"}</h1>
          {category?.description ? <p>{category.description}</p> : null}
        </div>
      </section>

      <section className="catalog-page__section">
        <div className="container">
          {loading ? <CatalogSkeleton cards={3} /> : null}
          {!loading && error ? (
            <CatalogError message={error} onRetry={load} />
          ) : null}

          {!loading && !error ? (
            <>
              {tags.length ? (
                <div className="catalog-page__filters" aria-label="Filtrar por etiqueta">
                  <button
                    type="button"
                    className={`catalog-chip catalog-chip--button ${
                      !tag ? "is-active" : ""
                    }`}
                    onClick={() => setTag("")}
                  >
                    Todas
                  </button>
                  {tags.map((item) => (
                    <button
                      key={item}
                      type="button"
                      className={`catalog-chip catalog-chip--button ${
                        tag === item ? "is-active" : ""
                      }`}
                      onClick={() => setTag(item)}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              ) : null}

              {filtered.length === 0 ? (
                <CatalogEmpty>
                  <p>
                    {tag
                      ? "No hay productos con esa etiqueta en esta categoría."
                      : "Aún no hay productos publicados en esta categoría."}
                  </p>
                  {tag ? (
                    <button
                      type="button"
                      className="catalog-chip catalog-chip--button"
                      onClick={() => setTag("")}
                    >
                      Ver todos
                    </button>
                  ) : (
                    <Link to="/productos">Volver a categorías</Link>
                  )}
                </CatalogEmpty>
              ) : (
                <div className="catalog-page__grid catalog-page__grid--products">
                  {filtered.map((product) => (
                    <ProductCard key={product._id} product={product} />
                  ))}
                </div>
              )}
            </>
          ) : null}
        </div>
      </section>
    </div>
  );
}

export default CategoryProductsPage;
