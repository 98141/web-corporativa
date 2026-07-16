import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Button from "../../components/common/Button/Button";
import Seo, { truncateMeta } from "../../components/seo/Seo";
import CatalogMedia from "../../components/catalog/CatalogMedia";
import {
  CatalogEmpty,
  CatalogError,
  CatalogSkeleton,
} from "../../components/catalog/CatalogStates";
import { getErrorMessage } from "../../services/api";
import { getPublicServiceBySlugRequest } from "../../services/catalog.public.service";
import "./catalogPublic.css";
import "../../components/catalog/CatalogMedia.css";
import "../../components/catalog/CatalogStates.css";

function ServiceDetailPage() {
  const { slug } = useParams();
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    setNotFound(false);

    try {
      const response = await getPublicServiceBySlugRequest(slug);
      setService(response.data);
    } catch (err) {
      if (err?.response?.status === 404) {
        setNotFound(true);
        setService(null);
      } else {
        setError(getErrorMessage(err, "No fue posible cargar la solución"));
      }
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    load();
  }, [load]);

  if (!loading && notFound) {
    return (
      <div className="catalog-page">
        <Seo
          title="Solución no encontrada"
          path={`/soluciones/${slug}`}
          noIndex
        />
        <section className="catalog-page__hero">
          <div className="container">
            <h1>Solución no disponible</h1>
            <p>Este servicio no existe o no está publicado.</p>
          </div>
        </section>
        <section className="catalog-page__section">
          <div className="container">
            <CatalogEmpty>
              <p>
                <Link to="/soluciones">Volver a soluciones</Link>
              </p>
            </CatalogEmpty>
          </div>
        </section>
      </div>
    );
  }

  const cover = service?.images?.[0] || service?.image || "";
  const seoTitle = service?.seo?.title || service?.name;
  const seoDescription = truncateMeta(
    service?.seo?.description ||
      service?.description ||
      "Soluciones de maquila Industrias Naisad."
  );

  return (
    <div className="catalog-page">
      <Seo
        title={seoTitle}
        description={seoDescription}
        path={`/soluciones/${slug}`}
        image={cover}
      />

      <section className="catalog-page__hero">
        <div className="container">
          <nav className="catalog-page__breadcrumb" aria-label="Miga de pan">
            <Link to="/soluciones">Soluciones</Link>
            <span>/</span>
            <span>{service?.name || "…"}</span>
          </nav>
          <h1>{service?.name || "Solución"}</h1>
        </div>
      </section>

      <section className="service-detail">
        <div className="container">
          {loading ? <CatalogSkeleton cards={1} /> : null}
          {!loading && error ? (
            <CatalogError message={error} onRetry={load} />
          ) : null}

          {!loading && !error && service ? (
            <div className="service-detail__content">
              {cover ? (
                <div className="service-detail__hero-media">
                  <CatalogMedia
                    src={cover}
                    alt={service.name}
                    ratio="21/9"
                    loading="eager"
                    fetchPriority="high"
                  />
                </div>
              ) : null}

              {service.description ? <p>{service.description}</p> : null}

              {(service.benefits || []).length ? (
                <div className="product-detail__block">
                  <h2>Beneficios</h2>
                  <ul className="product-detail__checks">
                    {service.benefits.map((item) => (
                      <li key={item}>
                        <span aria-hidden="true">✓</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <div className="product-detail__cta">
                <Button size="lg" to="/contacto#cotizacion">
                  Solicitar asesoría
                </Button>
              </div>
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}

export default ServiceDetailPage;
