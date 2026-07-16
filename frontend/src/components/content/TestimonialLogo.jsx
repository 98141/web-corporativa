import { useEffect, useState } from "react";
import logoNaisad from "../../assets/logo_naisad.png";
import { resolveMediaUrl } from "../../utils/mediaUrl";
import "./TestimonialLogo.css";

function TestimonialLogo({ testimonial, className = "" }) {
  const originalLogo = testimonial?.logo
    ? resolveMediaUrl(testimonial.logo)
    : "";
  const [source, setSource] = useState(originalLogo || logoNaisad);

  useEffect(() => {
    setSource(originalLogo || logoNaisad);
  }, [originalLogo]);

  const label = testimonial?.company || testimonial?.name || "Industrias Naisad";
  const usingFallback = source === logoNaisad;

  return (
    <span
      className={`testimonial-logo ${className}`.trim()}
      data-fallback={usingFallback ? "true" : undefined}
    >
      <img
        src={source}
        alt={usingFallback ? "Industrias Naisad" : `Logo de ${label}`}
        loading="lazy"
        decoding="async"
        onError={() => setSource(logoNaisad)}
      />
    </span>
  );
}

export default TestimonialLogo;
