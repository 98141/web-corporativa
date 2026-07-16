import { Helmet } from "react-helmet-async";

const DEFAULT_TITLE = "Industrias Naisad | Maquila de calidad";
const DEFAULT_DESCRIPTION =
  "Fabricamos productos de aseo del hogar, cuidado de la ropa y cuidado personal para marcas privadas.";

function Seo({ title, description, path = "" }) {
  const fullTitle = title
    ? `${title} | Industrias Naisad`
    : DEFAULT_TITLE;
  const metaDescription = description || DEFAULT_DESCRIPTION;
  const clientUrl = String(import.meta.env.VITE_CLIENT_URL || window.location.origin).replace(
    /\/$/,
    ""
  );
  const canonical = path ? `${clientUrl}${path.startsWith("/") ? path : `/${path}`}` : undefined;

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={metaDescription} />
      {canonical ? <link rel="canonical" href={canonical} /> : null}
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={metaDescription} />
    </Helmet>
  );
}

export default Seo;
export { DEFAULT_TITLE, DEFAULT_DESCRIPTION };
