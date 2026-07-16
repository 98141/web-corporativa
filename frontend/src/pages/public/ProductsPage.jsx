import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Seo from "../../components/seo/Seo";
import CatalogMedia from "../../components/catalog/CatalogMedia";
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

function ProductsPage() {
  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [categoriesResponse, featuredResponse] = await Promise.all([
        listPublicCategoriesRequest(),
        listPublicProductsRequest({ featured: true }),
      ]);
      setCategories(categoriesResponse.data || []);
      setFeatured(featuredResponse.data || []);
    } catch (err) {
      setError(getErrorMessage(err, "No fue posible cargar el catálogo"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="catalog-page">
      <Seo
        title="Productos"
        description="Explora las categorías de maquila Naisad: cuidado del hogar, de la ropa y personal."
        path="/productos"
      />

      <section className="catalog-page__hero">
        <div className="container">
          <h1>Productos</h1>
          <p>
            Fabricamos líneas listas para tu marca. Elige una categoría y conoce
            lo que nuestra planta puede producir bajo maquila.
          </p>
        </div>
      </section>

      <section className="catalog-page__section">
        <div className="container">
          <div className="catalog-page__section-head">
            <h2>Categorías</h2>
            <p>Tres líneas de producto con capacidad industrial y trazabilidad.</p>
          </div>

          {loading ? <CatalogSkeleton cards={3} /> : null}
          {!loading && error ? (
            <CatalogError message={error} onRetry={load} />
          ) : null}
          {!loading && !error && categories.length === 0 ? (
            <CatalogEmpty>
              <p>Pronto publicaremos nuestras categorías de producto.</p>
            </CatalogEmpty>
          ) : null}
          {!loading && !error && categories.length > 0 ? (
            <div className="catalog-page__grid">
              {categories.map((category) => (
                <Link
                  key={category._id}
                  to={`/productos/${category.slug}`}
                  className="catalog-category-card"
                >
                  <CatalogMedia
                    src={category.image}
                    alt={category.name}
                    ratio="16/10"
                    preferThumb
                  />
                  <div className="catalog-category-card__body">
                    <h2>{category.name}</h2>
                    {category.description ? <p>{category.description}</p> : null}
                    <span className="catalog-category-card__cta">Ver productos</span>
                  </div>
                </Link>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      {!loading && !error && featured.length > 0 ? (
        <section className="catalog-page__section catalog-page__section--muted">
          <div className="container">
            <div className="catalog-page__section-head">
              <h2>Productos destacados</h2>
              <p>Selección de referencias frecuentes en proyectos de marca privada.</p>
            </div>
            <div className="catalog-page__grid">
              {featured.slice(0, 6).map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}

export default ProductsPage;
