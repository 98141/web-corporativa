import { Helmet } from "react-helmet-async";
import { resolveMediaUrl } from "../../utils/mediaUrl";
import {
  DEFAULT_DESCRIPTION,
  DEFAULT_TITLE,
  OG_DEFAULT_IMAGE,
  SITE_NAME,
  getClientOrigin,
  toAbsoluteUrl,
  truncateMeta,
} from "./seoDefaults";

function resolveOgImage(image) {
  if (!image) {
    return toAbsoluteUrl(OG_DEFAULT_IMAGE);
  }
  if (/^https?:\/\//i.test(image) || image.startsWith("data:")) {
    return image;
  }
  // Assets Vite (/assets/...) viven en el origen del cliente
  if (image.startsWith("/assets/") || image.startsWith("data:")) {
    return toAbsoluteUrl(image);
  }
  // Medios del CMS (/uploads/...) en el backend
  const media = resolveMediaUrl(image);
  if (media) {
    return media;
  }
  return toAbsoluteUrl(OG_DEFAULT_IMAGE);
}

/**
 * Meta tags + Open Graph + Twitter Card para páginas públicas.
 * @param {string} [title] — segmento de página; se formatea como "{title} | Industrias Naisad"
 * @param {string} [description]
 * @param {string} [path] — ruta canónica relativa (ej. /nosotros)
 * @param {string} [image] — URL relativa o absoluta para og:image
 * @param {string} [type] — og:type (website | article | product)
 * @param {boolean} [noIndex]
 */
function Seo({
  title,
  description,
  path = "",
  image,
  type = "website",
  noIndex = false,
}) {
  const fullTitle = title ? `${title} | ${SITE_NAME}` : DEFAULT_TITLE;
  const metaDescription = truncateMeta(description || DEFAULT_DESCRIPTION);
  const origin = getClientOrigin();
  const canonicalPath = path
    ? path.startsWith("/")
      ? path
      : `/${path}`
    : "";
  const canonical = canonicalPath ? `${origin}${canonicalPath}` : origin || undefined;
  const ogImage = resolveOgImage(image);

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={metaDescription} />
      {noIndex ? <meta name="robots" content="noindex, nofollow" /> : null}
      {canonical ? <link rel="canonical" href={canonical} /> : null}

      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={metaDescription} />
      <meta property="og:type" content={type} />
      {canonical ? <meta property="og:url" content={canonical} /> : null}
      <meta property="og:image" content={ogImage} />
      <meta property="og:locale" content="es_CO" />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={metaDescription} />
      <meta name="twitter:image" content={ogImage} />
    </Helmet>
  );
}

export default Seo;
export {
  DEFAULT_TITLE,
  DEFAULT_DESCRIPTION,
  OG_DEFAULT_IMAGE,
  SITE_NAME,
  truncateMeta,
  toAbsoluteUrl,
  resolveOgImage,
};
