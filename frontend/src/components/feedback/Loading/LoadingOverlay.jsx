import "./LoadingOverlay.css";

function LoadingOverlay({ visible }) {
  if (!visible) {
    return null;
  }

  return (
    <div className="loading-overlay" role="status" aria-live="polite" aria-busy="true">
      <div className="loading-overlay__panel">
        <div className="loading-overlay__brand">Industrias Naisad</div>
        <div className="loading-overlay__spinner" aria-hidden="true" />
        <p className="loading-overlay__text">Cargando...</p>
      </div>
    </div>
  );
}

export default LoadingOverlay;
