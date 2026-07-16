import { useCallback, useEffect } from "react";
import { resolveMediaUrl } from "../../utils/mediaUrl";
import "./Lightbox.css";

function Lightbox({ src, alt = "", onClose }) {
  const handleBackdrop = useCallback(
    (event) => {
      if (event.target === event.currentTarget) {
        onClose();
      }
    },
    [onClose]
  );

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  if (!src) {
    return null;
  }

  return (
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label="Vista ampliada de imagen"
      onClick={handleBackdrop}
    >
      <button
        type="button"
        className="lightbox__close"
        aria-label="Cerrar"
        onClick={onClose}
      >
        ×
      </button>
      <img
        className="lightbox__image"
        src={resolveMediaUrl(src)}
        alt={alt}
      />
    </div>
  );
}

export default Lightbox;
