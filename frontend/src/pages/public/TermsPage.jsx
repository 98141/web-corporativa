import { useCallback, useEffect, useState } from "react";
import Seo from "../../components/seo/Seo";
import RichText from "../../components/content/RichText";
import { listContentRequest } from "../../services/content.service";
import { readContentValue } from "../../utils/content";
import "./LegalPage.css";
import "./publicPages.css";
import "../../components/content/RichText.css";

function TermsPage() {
  const [html, setHtml] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await listContentRequest("legal.terminos", {
        skipLoading: true,
      });
      setHtml(readContentValue(response.data, "legal.terminos"));
    } catch {
      setHtml("");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="legal-page">
      <Seo
        title="Términos y condiciones"
        description="Términos de uso del sitio web de Industrias Naisad."
        path="/terminos"
      />

      <section className="public-page__hero public-page__hero--short">
        <div className="container">
          <h1>Términos y condiciones</h1>
          <p>Condiciones de uso del sitio web corporativo de Industrias Naisad.</p>
        </div>
      </section>

      <section className="public-page__section">
        <div className="container legal-page__content">
          {loading ? (
            <div className="public-page__skel" aria-hidden="true">
              <div className="public-page__skel-line public-page__skel-line--title" />
              <div className="public-page__skel-line" />
              <div className="public-page__skel-line" />
              <div className="public-page__skel-line" />
            </div>
          ) : (
            <RichText html={html} />
          )}
        </div>
      </section>
    </div>
  );
}

export default TermsPage;
