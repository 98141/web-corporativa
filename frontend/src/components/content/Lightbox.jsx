import { useCallback, useEffect, useRef } from "react";
import { resolveMediaUrl } from "../../utils/mediaUrl";
import "./Lightbox.css";

function Lightbox({ src, alt = "", onClose }) {
  const closeRef = useRef(null);
  const previousFocusRef = useRef(null);

  const handleBackdrop = useCallback(
    (event) => {
      if (event.target === event.currentTarget) {
        onClose();
      }
    },
    [onClose]
  );

  useEffect(() => {
    previousFocusRef.current = document.activeElement;
    closeRef.current?.focus();

    function onKeyDown(event) {
      if (event.key === "Escape") {
        onClose();
        return;
      }

      // Trampa de foco básica (solo el botón cerrar es interactivo)
      if (event.key === "Tab") {
        event.preventDefault();
        closeRef.current?.focus();
      }
    }

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
      if (
        previousFocusRef.current &&
        typeof previousFocusRef.current.focus === "function"
      ) {
        previousFocusRef.current.focus();
      }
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
        ref={closeRef}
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
        loading="eager"
        decoding="async"
      />
    </div>
  );
}

export default Lightbox;
