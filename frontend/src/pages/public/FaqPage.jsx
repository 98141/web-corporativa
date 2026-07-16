import { useCallback, useEffect, useMemo, useState } from "react";
import Seo from "../../components/seo/Seo";
import JsonLd from "../../components/seo/JsonLd";
import Accordion from "../../components/content/Accordion";
import { listPublicFaqsRequest } from "../../services/content.service";
import "./FaqPage.css";
import "./publicPages.css";
import "../../components/content/Accordion.css";

function FaqPage() {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openId, setOpenId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await listPublicFaqsRequest();
      const items = response.data || [];
      setFaqs(items);
      setOpenId(items[0]?._id || null);
    } catch {
      setFaqs([]);
      setOpenId(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const accordionItems = useMemo(
    () =>
      faqs.map((faq) => ({
        id: faq._id,
        title: faq.question,
        content: faq.answer,
      })),
    [faqs]
  );

  const faqJsonLd = useMemo(() => {
    if (!faqs.length) {
      return null;
    }
    return {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer,
        },
      })),
    };
  }, [faqs]);

  return (
    <div className="faq-page">
      <Seo
        title="Preguntas frecuentes"
        description="Respuestas sobre maquila, fórmulas, volúmenes mínimos y marca privada en Industrias Naisad."
        path="/preguntas-frecuentes"
      />
      <JsonLd id="faqpage" data={faqJsonLd} />

      <section className="public-page__hero public-page__hero--short">
        <div className="container">
          <h1>Preguntas frecuentes</h1>
          <p>
            Resolvemos las dudas más comunes sobre nuestro proceso de maquila y
            cómo trabajar con tu marca.
          </p>
        </div>
      </section>

      <section className="public-page__section">
        <div className="container faq-page__content">
          {loading ? (
            <div className="public-page__skel" aria-hidden="true">
              {Array.from({ length: 5 }).map((_, index) => (
                <div
                  key={index}
                  className="public-page__skel-line public-page__skel-line--title"
                />
              ))}
            </div>
          ) : faqs.length === 0 ? (
            <p className="faq-page__empty">
              Pronto publicaremos las preguntas frecuentes.
            </p>
          ) : (
            <Accordion
              items={accordionItems}
              openId={openId}
              onToggle={setOpenId}
            />
          )}
        </div>
      </section>
    </div>
  );
}

export default FaqPage;
