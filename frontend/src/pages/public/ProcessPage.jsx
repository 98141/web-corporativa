import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Button from "../../components/common/Button/Button";
import Seo from "../../components/seo/Seo";
import ProcessStepIcon from "../../components/content/ProcessStepIcon";
import {
  listContentRequest,
  listPublicFaqsRequest,
  listPublicProcessStepsRequest,
} from "../../services/content.service";
import { readContentValue } from "../../utils/content";
import "./ProcessPage.css";
import "./publicPages.css";
import "../../components/content/ProcessStepIcon.css";

function ProcessPage() {
  const [intro, setIntro] = useState("");
  const [steps, setSteps] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [loadingIntro, setLoadingIntro] = useState(true);
  const [loadingSteps, setLoadingSteps] = useState(true);
  const [loadingFaqs, setLoadingFaqs] = useState(true);

  const loadIntro = useCallback(async () => {
    setLoadingIntro(true);
    try {
      const response = await listContentRequest("proceso.", {
        skipLoading: true,
      });
      setIntro(readContentValue(response.data, "proceso.intro"));
    } catch {
      setIntro("");
    } finally {
      setLoadingIntro(false);
    }
  }, []);

  const loadSteps = useCallback(async () => {
    setLoadingSteps(true);
    try {
      const response = await listPublicProcessStepsRequest();
      setSteps(response.data || []);
    } catch {
      setSteps([]);
    } finally {
      setLoadingSteps(false);
    }
  }, []);

  const loadFaqs = useCallback(async () => {
    setLoadingFaqs(true);
    try {
      const response = await listPublicFaqsRequest();
      setFaqs((response.data || []).slice(0, 3));
    } catch {
      setFaqs([]);
    } finally {
      setLoadingFaqs(false);
    }
  }, []);

  useEffect(() => {
    loadIntro();
    loadSteps();
    loadFaqs();
  }, [loadIntro, loadSteps, loadFaqs]);

  return (
    <div className="process-page">
      <Seo
        title="Proceso de maquila"
        description="Conoce las etapas del proceso de maquila de Industrias Naisad, desde la idea hasta la entrega."
        path="/proceso-de-maquila"
      />

      <section className="public-page__hero public-page__hero--short">
        <div className="container">
          <h1>Proceso de maquila</h1>
          {loadingIntro ? (
            <div className="public-page__skel" aria-hidden="true">
              <div className="public-page__skel-line" />
            </div>
          ) : (
            <p>
              {intro ||
                "Así acompañamos tu proyecto de maquila, desde la idea hasta la entrega."}
            </p>
          )}
        </div>
      </section>

      <section className="public-page__section">
        <div className="container">
          <header className="public-page__section-head">
            <h2>Etapas del proceso</h2>
            <p>
              Un recorrido claro y trazable para llevar tu producto a mercado con
              respaldo industrial.
            </p>
          </header>

          {loadingSteps ? (
            <div className="process-page__timeline process-page__timeline--skel" aria-hidden="true">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="process-page__step-skel" />
              ))}
            </div>
          ) : steps.length === 0 ? (
            <p className="process-page__empty">
              Pronto publicaremos las etapas del proceso.
            </p>
          ) : (
            <ol className="process-page__timeline">
              {steps.map((step, index) => (
                <li
                  key={step._id}
                  className={`process-page__step ${
                    index % 2 === 1 ? "process-page__step--alt" : ""
                  }`}
                >
                  <div className="process-page__step-marker">
                    <span className="process-page__step-num">{index + 1}</span>
                    <ProcessStepIcon iconId={step.icon || "idea"} />
                  </div>
                  <div className="process-page__step-body">
                    <h3>{step.title}</h3>
                    {step.description ? <p>{step.description}</p> : null}
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>
      </section>

      <section className="public-page__section public-page__section--muted">
        <div className="container">
          <header className="public-page__section-head">
            <h2>Preguntas relacionadas</h2>
            <p>Respuestas rápidas sobre tiempos, fórmulas y marca privada.</p>
          </header>

          {loadingFaqs ? (
            <div className="public-page__skel" aria-hidden="true">
              <div className="public-page__skel-line public-page__skel-line--title" />
              <div className="public-page__skel-line" />
              <div className="public-page__skel-line" />
            </div>
          ) : faqs.length === 0 ? (
            <p className="process-page__empty">
              Consulta todas las preguntas en{" "}
              <Link to="/preguntas-frecuentes">Preguntas frecuentes</Link>.
            </p>
          ) : (
            <div className="process-page__faqs">
              {faqs.map((faq) => (
                <article key={faq._id} className="process-page__faq">
                  <h3>{faq.question}</h3>
                  <p>{faq.answer}</p>
                </article>
              ))}
              <Link className="process-page__faqs-link" to="/preguntas-frecuentes">
                Ver todas las preguntas frecuentes →
              </Link>
            </div>
          )}
        </div>
      </section>

      <section className="public-page__cta">
        <div className="container public-page__cta-inner">
          <h2>¿Listo para fabricar tu producto?</h2>
          <p>
            Completa el formulario de cotización y un asesor comercial te
            contactará para continuar.
          </p>
          <Button size="lg" to="/contacto#cotizacion">
            Solicitar cotización
          </Button>
        </div>
      </section>
    </div>
  );
}

export default ProcessPage;
