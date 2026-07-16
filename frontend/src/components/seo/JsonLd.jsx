import { Helmet } from "react-helmet-async";

// Escapa el signo "menor que" para que un valor admin-editable (ej. nombre o
// descripción de producto) nunca pueda cerrar el tag <script> e inyectar
// marcado en la página; el escape sigue siendo JSON válido para cualquier
// parser (se decodifica de vuelta al mismo carácter).
function serializeJsonLd(item) {
  return JSON.stringify(item).replace(/</g, "\\u003c");
}

function JsonLd({ data, id = "jsonld" }) {
  if (!data) {
    return null;
  }

  const payload = Array.isArray(data) ? data.filter(Boolean) : [data];
  if (!payload.length) {
    return null;
  }

  return (
    <Helmet>
      {payload.map((item, index) => (
        <script
          key={`${id}-${index}`}
          type="application/ld+json"
          // Contenido JSON-LD: no usar children (Helmet puede escapar)
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(item) }}
        />
      ))}
    </Helmet>
  );
}

export default JsonLd;
