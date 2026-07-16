import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Button from "../../components/common/Button/Button";
import Seo from "../../components/seo/Seo";
import TestimonialLogo from "../../components/content/TestimonialLogo";
import { listPublicTestimonialsRequest } from "../../services/content.service";
import "./TestimonialsPage.css";
import "./publicPages.css";

function TestimonialsPage() {
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await listPublicTestimonialsRequest();
      setTestimonials(response.data?.items || []);
    } catch {
      setTestimonials([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="testimonials-public">
      <Seo
        title="Testimonios de nuestros clientes"
        description="Conoce la experiencia de las marcas que confían en Industrias Naisad para fabricar sus productos."
        path="/testimonios"
      />

      <section className="public-page__hero public-page__hero--short">
        <div className="container">
          <h1>Lo que dicen nuestros clientes</h1>
          <p>
            Experiencias de marcas que han confiado en nuestra capacidad,
            calidad y acompañamiento.
          </p>
        </div>
      </section>

      <section className="public-page__section">
        <div className="container">
          {loading ? (
            <div className="testimonials-public__grid" aria-hidden="true">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="testimonials-public__card testimonials-public__card--skeleton"
                >
                  <span />
                  <span />
                  <span />
                </div>
              ))}
            </div>
          ) : testimonials.length === 0 ? (
            <div className="testimonials-public__empty">
              <h2>Pronto compartiremos nuevas experiencias</h2>
              <p>
                Todavía no hay testimonios publicados. Puedes conocer más
                sobre Industrias Naisad desde nuestra página de inicio.
              </p>
              <Link to="/">Volver al inicio</Link>
            </div>
          ) : (
            <div className="testimonials-public__grid">
              {testimonials.map((testimonial) => (
                <article
                  key={testimonial._id}
                  className="testimonials-public__card"
                >
                  <TestimonialLogo testimonial={testimonial} />
                  <span
                    className="testimonials-public__quote"
                    aria-hidden="true"
                  >
                    “
                  </span>
                  <blockquote>{testimonial.text}</blockquote>
                  <footer>
                    <strong>{testimonial.name}</strong>
                    {testimonial.company ? (
                      <span>{testimonial.company}</span>
                    ) : null}
                  </footer>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="testimonials-public__cta">
        <div className="container">
          <h2>¿Quieres fabricar los productos de tu marca?</h2>
          <p>Cuéntanos tu proyecto y recibe acompañamiento comercial.</p>
          <Button size="lg" to="/contacto#cotizacion">
            Solicitar cotización
          </Button>
        </div>
      </section>
    </div>
  );
}

export default TestimonialsPage;
