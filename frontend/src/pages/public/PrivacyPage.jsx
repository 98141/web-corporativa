import { useCallback, useEffect, useState } from "react";
import Seo from "../../components/seo/Seo";
import RichText from "../../components/content/RichText";
import { listContentRequest } from "../../services/content.service";
import { readContentValue } from "../../utils/content";
import "./LegalPage.css";
import "./publicPages.css";
import "../../components/content/RichText.css";

function PrivacyPage() {
  const [html, setHtml] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await listContentRequest("legal.privacidad", {
        skipLoading: true,
      });
      setHtml(readContentValue(response.data, "legal.privacidad"));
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
        title="Política de privacidad"
        description="Política de tratamiento de datos personales de Industrias Naisad conforme a la Ley 1581 de 2012."
        path="/politica-de-privacidad"
      />

      <section className="public-page__hero public-page__hero--short">
        <div className="container">
          <h1>Política de privacidad</h1>
          <p>Tratamiento de datos personales conforme a la normativa colombiana.</p>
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

export default PrivacyPage;
