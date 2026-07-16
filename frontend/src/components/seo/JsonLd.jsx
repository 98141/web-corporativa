import { Helmet } from "react-helmet-async";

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
          dangerouslySetInnerHTML={{ __html: JSON.stringify(item) }}
        />
      ))}
    </Helmet>
  );
}

export default JsonLd;
