import JsonLd from "./JsonLd";
import { usePublicSite } from "../../context/PublicSiteContext";
import { getClientOrigin, SITE_NAME, toAbsoluteUrl } from "./seoDefaults";
import logoNaisad from "../../assets/logo_naisad.png";

function OrganizationJsonLd() {
  const { contactInfo } = usePublicSite();
  const origin = getClientOrigin();

  const sameAs = [
    contactInfo?.socialLinks?.facebook,
    contactInfo?.socialLinks?.instagram,
    contactInfo?.socialLinks?.linkedin,
    contactInfo?.socialLinks?.tiktok,
  ].filter(Boolean);

  const data = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: origin || undefined,
    logo: toAbsoluteUrl(logoNaisad),
    email: contactInfo?.email || undefined,
    telephone: contactInfo?.phone || undefined,
    address: contactInfo?.address
      ? {
          "@type": "PostalAddress",
          streetAddress: contactInfo.address,
          addressCountry: "CO",
        }
      : undefined,
    sameAs: sameAs.length ? sameAs : undefined,
  };

  Object.keys(data).forEach((key) => {
    if (data[key] === undefined) {
      delete data[key];
    }
  });

  return <JsonLd id="organization" data={data} />;
}

export default OrganizationJsonLd;
