import Button from "../common/Button/Button";
import "./CatalogStates.css";

export function CatalogSkeleton({ cards = 3, className = "" }) {
  return (
    <div className={`catalog-skeleton ${className}`.trim()} aria-hidden="true">
      {Array.from({ length: cards }).map((_, index) => (
        <div key={index} className="catalog-skeleton__card">
          <div className="catalog-skeleton__media" />
          <div className="catalog-skeleton__line" />
          <div className="catalog-skeleton__line catalog-skeleton__line--short" />
        </div>
      ))}
    </div>
  );
}

export function CatalogError({ message, onRetry }) {
  return (
    <div className="catalog-error" role="alert">
      <p>{message || "No fue posible cargar el contenido."}</p>
      {onRetry ? (
        <Button type="button" variant="secondary" onClick={onRetry}>
          Reintentar
        </Button>
      ) : null}
    </div>
  );
}

export function CatalogEmpty({ children }) {
  return <div className="catalog-empty">{children}</div>;
}
