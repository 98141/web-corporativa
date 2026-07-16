import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { WHATSAPP_MESSAGE } from "../constants/contact";
import { getContactInfoRequest, listContentRequest } from "../services/content.service";

const PublicSiteContext = createContext({
  contactInfo: null,
  footerTagline: "",
  whatsappNumber: "",
  whatsappHref: "",
  loading: true,
});

export function PublicSiteProvider({ children }) {
  const [contactInfo, setContactInfo] = useState(null);
  const [footerTagline, setFooterTagline] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const [contactResponse, contentResponse] = await Promise.all([
          getContactInfoRequest({ skipLoading: true }),
          listContentRequest("footer.", { skipLoading: true }),
        ]);

        if (!active) return;

        setContactInfo(contactResponse.data || null);
        setFooterTagline(
          contentResponse.data?.["footer.tagline"]?.value ||
            "Maquila industrial para marcas privadas."
        );
      } catch {
        if (!active) return;
        setContactInfo(null);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  const whatsappNumber = contactInfo?.whatsapp || "";
  const whatsappHref = whatsappNumber
    ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`
    : "";

  const value = useMemo(
    () => ({
      contactInfo,
      footerTagline,
      whatsappNumber,
      whatsappHref,
      loading,
    }),
    [contactInfo, footerTagline, whatsappNumber, whatsappHref, loading]
  );

  return (
    <PublicSiteContext.Provider value={value}>
      {children}
    </PublicSiteContext.Provider>
  );
}

export function usePublicSite() {
  return useContext(PublicSiteContext);
}

export default PublicSiteContext;
