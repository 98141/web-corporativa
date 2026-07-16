import { useEffect, useRef } from "react";
import Button from "../../common/Button/Button";
import "./AttachmentViewer.css";

function AttachmentViewer({
  open,
  src,
  filename,
  onClose,
  onDownload,
}) {
  const closeRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    if (!open) {
      return undefined;
    }

    previousFocusRef.current = document.activeElement;
    closeRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        onClose?.();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previousFocusRef.current?.focus?.();
    };
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  return (
    <div
      className="attachment-viewer"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose?.();
        }
      }}
    >
      <section
        className="attachment-viewer__panel"
        role="dialog"
        aria-modal="true"
        aria-label={`Vista de ${filename || "adjunto"}`}
      >
        <header>
          <strong>{filename}</strong>
          <button
            ref={closeRef}
            type="button"
            aria-label="Cerrar visor"
            onClick={onClose}
          >
            ×
          </button>
        </header>
        <div className="attachment-viewer__body">
          <img src={src} alt={filename || "Imagen adjunta"} />
        </div>
        <footer>
          <Button variant="secondary" onClick={onDownload}>
            Descargar
          </Button>
        </footer>
      </section>
    </div>
  );
}

export default AttachmentViewer;
