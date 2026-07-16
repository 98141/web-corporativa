import { useCallback, useEffect, useState } from "react";
import Seo from "../../components/seo/Seo";
import { ServiceCard } from "../../components/catalog/CatalogMedia";
import {
  CatalogEmpty,
  CatalogError,
  CatalogSkeleton,
} from "../../components/catalog/CatalogStates";
import { getErrorMessage } from "../../services/api";
import { listPublicServicesRequest } from "../../services/catalog.public.service";
import "./catalogPublic.css";
import "../../components/catalog/CatalogMedia.css";
import "../../components/catalog/CatalogStates.css";

function SolutionsPage() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await listPublicServicesRequest();
      setServices(response.data || []);
    } catch (err) {
      setError(getErrorMessage(err, "No fue posible cargar las soluciones"));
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
        title="Soluciones"
        description="Maquila, marca privada, envasado, personalización y asesoría de producto y empaque."
        path="/soluciones"
      />

      <section className="catalog-page__hero">
        <div className="container">
          <h1>Soluciones</h1>
          <p>
            Lo que Naisad hace por tu marca: acompañamiento integral desde la
            definición del producto hasta el envasado y etiquetado.
          </p>
        </div>
      </section>

      <section className="catalog-page__section">
        <div className="container">
          {loading ? <CatalogSkeleton cards={3} /> : null}
          {!loading && error ? (
            <CatalogError message={error} onRetry={load} />
          ) : null}
          {!loading && !error && services.length === 0 ? (
            <CatalogEmpty>
              <p>Pronto publicaremos nuestras soluciones de servicio.</p>
            </CatalogEmpty>
          ) : null}
          {!loading && !error && services.length > 0 ? (
            <div className="catalog-page__grid">
              {services.map((service) => (
                <ServiceCard key={service._id} service={service} />
              ))}
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}

export default SolutionsPage;
