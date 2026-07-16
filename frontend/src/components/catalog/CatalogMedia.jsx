import { Link } from "react-router-dom";
import logoNaisad from "../../assets/logo_naisad.png";
import { resolveMediaUrl, toThumbPath } from "../../utils/mediaUrl";
import "./CatalogMedia.css";

/**
 * Media de catálogo con aspect-ratio fijo (anti-CLS).
 * Grids/listados: preferThumb. Fichas: imagen completa + eager si es LCP.
 */
function CatalogMedia({
  src,
  alt = "",
  className = "",
  preferThumb = false,
  ratio = "4/3",
  loading = "lazy",
  fetchPriority,
  width,
  height,
}) {
  const resolved = src
    ? resolveMediaUrl(preferThumb ? toThumbPath(src) || src : src)
    : "";

  const imgProps = {
    alt,
    loading,
    decoding: loading === "eager" ? "sync" : "async",
    ...(fetchPriority ? { fetchPriority } : {}),
    ...(width ? { width } : {}),
    ...(height ? { height } : {}),
  };

  if (!resolved) {
    return (
      <div
        className={`catalog-media catalog-media--placeholder ${className}`.trim()}
        style={{ aspectRatio: ratio }}
        aria-hidden={alt ? undefined : true}
      >
        <img src={logoNaisad} alt="" loading="lazy" decoding="async" />
      </div>
    );
  }

  return (
    <div
      className={`catalog-media ${className}`.trim()}
      style={{ aspectRatio: ratio }}
    >
      <img
        src={resolved}
        {...imgProps}
        onError={(event) => {
          if (preferThumb && src) {
            event.currentTarget.src = resolveMediaUrl(src);
            return;
          }
          event.currentTarget.style.display = "none";
          event.currentTarget.parentElement?.classList.add(
            "catalog-media--placeholder"
          );
        }}
      />
    </div>
  );
}

export function ProductCard({ product }) {
  const image = product.image || product.images?.[0] || "";

  return (
    <Link to={`/producto/${product.slug}`} className="catalog-card">
      <CatalogMedia src={image} alt={product.name} preferThumb ratio="4/3" />
      <div className="catalog-card__body">
        <h3>{product.name}</h3>
        {product.shortDesc ? <p>{product.shortDesc}</p> : null}
        {(product.tags || []).length ? (
          <div className="catalog-chips">
            {product.tags.slice(0, 4).map((tag) => (
              <span key={tag} className="catalog-chip">
                {tag}
              </span>
            ))}
          </div>
        ) : null}
        <span className="catalog-card__cta">Ver detalle</span>
      </div>
    </Link>
  );
}

export function ServiceCard({ service }) {
  const image = service.image || service.images?.[0] || "";
  const summary =
    service.description?.length > 140
      ? `${service.description.slice(0, 140).trim()}…`
      : service.description;

  return (
    <Link to={`/soluciones/${service.slug}`} className="catalog-card">
      <CatalogMedia src={image} alt={service.name} preferThumb ratio="4/3" />
      <div className="catalog-card__body">
        <h3>{service.name}</h3>
        {summary ? <p>{summary}</p> : null}
        <span className="catalog-card__cta">Ver solución</span>
      </div>
    </Link>
  );
}

export default CatalogMedia;
