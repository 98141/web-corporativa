import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Button from "../../components/common/Button/Button";
import Seo from "../../components/seo/Seo";
import TestimonialLogo from "../../components/content/TestimonialLogo";
import CatalogMedia, { ServiceCard } from "../../components/catalog/CatalogMedia";
import { CatalogSkeleton } from "../../components/catalog/CatalogStates";
import {
  listContentRequest,
  listPublicProcessStepsRequest,
  listPublicTestimonialsRequest,
} from "../../services/content.service";
import {
  listPublicCategoriesRequest,
  listPublicServicesRequest,
} from "../../services/catalog.public.service";
import { resolveMediaUrl } from "../../utils/mediaUrl";
import "./HomePage.css";
import "../../components/catalog/CatalogMedia.css";
import "../../components/catalog/CatalogStates.css";
import "./catalogPublic.css";

function readValue(map, key) {
  return map?.[key]?.value ?? "";
}

function readImage(map, key) {
  return map?.[key]?.image || map?.[key]?.value || "";
}

const BENEFIT_ICONS = [
  // Capacidad
  <svg key="capacity" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="currentColor"
      d="M3 20V9l5-3v3l4-2.4V9l5-3v3l4-2.4V20H3zm2-2h14V9.9l-2 1.2V8.6l-3 1.8V13l-4 2.4v-3.2L7 13.6V10.4L5 11.6V18z"
    />
  </svg>,
  // Calidad / higiene
  <svg key="quality" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="currentColor"
      d="M12 2l7 3v6.5c0 4.4-2.9 8.4-7 9.5-4.1-1.1-7-5.1-7-9.5V5l7-3zm0 2.2L7 6.1v5.4c0 3.3 2.1 6.3 5 7.3 2.9-1 5-4 5-7.3V6.1l-5-1.9zm-1.1 9.7l-2.4-2.4 1.4-1.4 1 1 3.3-3.3 1.4 1.4-4.7 4.7z"
    />
  </svg>,
  // Tecnología / marca
  <svg key="tech" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="currentColor"
      d="M4 4h16v4H4V4zm0 6h7v10H4V10zm9 0h7v4h-7v-4zm0 6h7v4h-7v-4z"
    />
  </svg>,
  // Confianza / sostenibilidad
  <svg key="trust" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="currentColor"
      d="M12 3c2.8 2.4 5.2 3.6 7.2 3.7-.2 4.7-2.2 8.3-6 10.8L12 21l-1.2-1.5C7 15 5 11.4 4.8 6.7 6.8 6.6 9.2 5.4 12 3zm0 2.4c-1.8 1.3-3.5 2.1-5.1 2.4.3 3.5 1.7 6.1 4.4 8.4l.7.6.7-.6c2.7-2.3 4.1-4.9 4.4-8.4-1.6-.3-3.3-1.1-5.1-2.4z"
    />
  </svg>,
];

function ProcessStepCard({ step, index, interactive = false }) {
  return (
    <li
      className="home-page__process-step"
      tabIndex={interactive ? 0 : undefined}
    >
      <span className="home-page__process-num">{index + 1}</span>
      <strong>{step.title}</strong>
      {step.description ? <p>{step.description}</p> : null}
    </li>
  );
}

function HomeSkeleton({ variant = "cards", count = 3 }) {
  if (variant === "hero") {
    return (
      <div className="home-skel home-skel--hero" aria-hidden="true">
        <div className="home-skel__line home-skel__line--brand" />
        <div className="home-skel__line home-skel__line--title" />
        <div className="home-skel__line home-skel__line--title home-skel__line--short" />
        <div className="home-skel__line" />
        <div className="home-skel__line home-skel__line--short" />
        <div className="home-skel__actions">
          <span />
          <span />
        </div>
      </div>
    );
  }

  if (variant === "benefits") {
    return (
      <div className="home-skel home-skel--benefits" aria-hidden="true">
        {Array.from({ length: count }).map((_, index) => (
          <div key={index} className="home-skel__benefit">
            <span className="home-skel__icon" />
            <div className="home-skel__line" />
            <div className="home-skel__line home-skel__line--short" />
          </div>
        ))}
      </div>
    );
  }

  if (variant === "process") {
    return (
      <div className="home-skel home-skel--process" aria-hidden="true">
        {Array.from({ length: count }).map((_, index) => (
          <div key={index} className="home-skel__process-step">
            <span className="home-skel__dot" />
            <div className="home-skel__line" />
            <div className="home-skel__line home-skel__line--short" />
          </div>
        ))}
      </div>
    );
  }

  if (variant === "infra") {
    return (
      <div className="home-skel home-skel--infra" aria-hidden="true">
        <div className="home-skel__media" />
        <div className="home-skel__stack">
          <div className="home-skel__line home-skel__line--title" />
          <div className="home-skel__line" />
          <div className="home-skel__line" />
          <div className="home-skel__line home-skel__line--short" />
        </div>
      </div>
    );
  }

  if (variant === "cta") {
    return (
      <div className="home-skel home-skel--cta" aria-hidden="true">
        <div className="home-skel__line home-skel__line--title" />
        <div className="home-skel__line" />
        <span className="home-skel__btn" />
      </div>
    );
  }

  return <CatalogSkeleton cards={count} />;
}

function HomePage() {
  const [content, setContent] = useState(null);
  const [contentLoading, setContentLoading] = useState(true);

  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  const [steps, setSteps] = useState([]);
  const [stepsLoading, setStepsLoading] = useState(true);

  const [services, setServices] = useState([]);
  const [servicesLoading, setServicesLoading] = useState(true);

  const [testimonials, setTestimonials] = useState([]);
  const [testimonialsTotal, setTestimonialsTotal] = useState(0);
  const [testimonialsLoading, setTestimonialsLoading] = useState(true);
  const [testimonialIndex, setTestimonialIndex] = useState(0);

  const loadContent = useCallback(async () => {
    setContentLoading(true);
    try {
      const response = await listContentRequest("home.", { skipLoading: true });
      setContent(response.data || {});
    } catch {
      setContent({});
    } finally {
      setContentLoading(false);
    }
  }, []);

  const loadCategories = useCallback(async () => {
    setCategoriesLoading(true);
    try {
      const response = await listPublicCategoriesRequest();
      setCategories((response.data || []).slice(0, 3));
    } catch {
      setCategories([]);
    } finally {
      setCategoriesLoading(false);
    }
  }, []);

  const loadSteps = useCallback(async () => {
    setStepsLoading(true);
    try {
      const response = await listPublicProcessStepsRequest();
      setSteps(response.data || []);
    } catch {
      setSteps([]);
    } finally {
      setStepsLoading(false);
    }
  }, []);

  const loadServices = useCallback(async () => {
    setServicesLoading(true);
    try {
      const response = await listPublicServicesRequest();
      setServices((response.data || []).slice(0, 3));
    } catch {
      setServices([]);
    } finally {
      setServicesLoading(false);
    }
  }, []);

  const loadTestimonials = useCallback(async () => {
    setTestimonialsLoading(true);
    try {
      const response = await listPublicTestimonialsRequest({
        params: { limit: 5 },
      });
      setTestimonials(response.data?.items || []);
      setTestimonialsTotal(response.data?.total || 0);
      setTestimonialIndex(0);
    } catch {
      setTestimonials([]);
      setTestimonialsTotal(0);
    } finally {
      setTestimonialsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadContent();
    loadCategories();
    loadSteps();
    loadServices();
    loadTestimonials();
  }, [loadContent, loadCategories, loadSteps, loadServices, loadTestimonials]);

  useEffect(() => {
    if (testimonials.length <= 1) {
      return undefined;
    }
    const timer = window.setInterval(() => {
      setTestimonialIndex((current) => (current + 1) % testimonials.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [testimonials.length]);

  const benefits = useMemo(() => {
    return [1, 2, 3, 4].map((index) => ({
      title: readValue(content, `home.benefits.${index}.title`),
      text: readValue(content, `home.benefits.${index}.text`),
      icon: BENEFIT_ICONS[index - 1],
    }));
  }, [content]);

  const heroTitle = readValue(content, "home.hero.title");
  const heroSubtitle = readValue(content, "home.hero.subtitle");
  const heroImage = readImage(content, "home.hero.image");
  const heroImageUrl = heroImage ? resolveMediaUrl(heroImage) : "";

  const infraTitle = readValue(content, "home.infra.title");
  const infraText = readValue(content, "home.infra.text");
  const infraImage = readImage(content, "home.infra.image");

  const ctaTitle = readValue(content, "home.cta.title");
  const ctaText = readValue(content, "home.cta.text");
  const benefitsTitle =
    readValue(content, "home.benefits.title") || "Por qué elegir Industrias Naisad";

  const activeTestimonial = testimonials[testimonialIndex];
  const showTestimonials =
    testimonialsLoading || testimonials.length > 0;

  return (
    <div className="home-page">
      <Seo
        title="Inicio"
        description="Maquila industrial para marcas privadas: hogar, ropa y cuidado personal con capacidad, calidad y trazabilidad."
        path="/"
        image={heroImage}
      />

      <section
        className={`home-page__hero ${heroImageUrl ? "home-page__hero--has-image" : ""}`}
      >
        {heroImageUrl ? (
          <img
            className="home-page__hero-img"
            src={heroImageUrl}
            alt=""
            width={1920}
            height={1080}
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
        ) : null}
        <div className="home-page__hero-overlay" aria-hidden="true" />
        <div className="container home-page__hero-inner">
          {contentLoading ? (
            <HomeSkeleton variant="hero" />
          ) : (
            <>
              <p className="home-page__brand">Industrias Naisad</p>
              <h1>{heroTitle || "Fabricamos los productos de tu marca"}</h1>
              <p className="home-page__hero-subtitle">
                {heroSubtitle ||
                  "Maquila industrial con procesos estandarizados, trazabilidad y acompañamiento comercial."}
              </p>
              <div className="home-page__actions">
                <Button size="lg" to="/contacto#cotizacion">
                  Solicitar cotización
                </Button>
                <Button
                  size="lg"
                  variant="ghost"
                  className="home-page__btn-outline"
                  to="/proceso-de-maquila"
                >
                  Conoce el proceso
                </Button>
              </div>
            </>
          )}
        </div>
      </section>

      <section className="home-page__section">
        <div className="container">
          <header className="home-page__section-head">
            <h2>¿Qué podemos fabricar para tu marca?</h2>
            <p>
              Tres líneas de producto con capacidad industrial, higiene de
              proceso y control de calidad.
            </p>
          </header>

          {categoriesLoading ? <HomeSkeleton count={3} /> : null}
          {!categoriesLoading && categories.length === 0 ? (
            <p className="home-page__empty">
              Pronto publicaremos nuestras categorías de producto.
            </p>
          ) : null}
          {!categoriesLoading && categories.length > 0 ? (
            <div className="home-page__categories">
              {categories.map((category) => (
                <Link
                  key={category._id}
                  to={`/productos/${category.slug}`}
                  className="catalog-category-card home-page__category-card"
                >
                  <CatalogMedia
                    src={category.image}
                    alt={category.name}
                    ratio="16/10"
                    preferThumb
                  />
                  <div className="catalog-category-card__body">
                    <h3>{category.name}</h3>
                    {category.description ? <p>{category.description}</p> : null}
                    <span className="catalog-category-card__cta">
                      Ver productos
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      <section className="home-page__section home-page__section--tight">
        <div className="container">
          <header className="home-page__section-head">
            <h2>{benefitsTitle}</h2>
          </header>

          {contentLoading ? (
            <HomeSkeleton variant="benefits" count={4} />
          ) : (
            <div className="home-page__benefits">
              {benefits.map((benefit, index) => (
                <article
                  key={`benefit-${index}`}
                  className="home-page__benefit"
                >
                  <span className="home-page__benefit-icon">{benefit.icon}</span>
                  <h3>{benefit.title}</h3>
                  <p>{benefit.text}</p>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="home-page__section home-page__section--muted">
        <div className="container">
          <header className="home-page__section-head home-page__section-head--row">
            <div>
              <h2>Proceso de maquila</h2>
              <p>Del requerimiento a la entrega, con etapas claras y trazables.</p>
            </div>
            <Button variant="ghost" to="/proceso-de-maquila">
              Ver el proceso completo
            </Button>
          </header>

          {stepsLoading ? (
            <HomeSkeleton variant="process" count={5} />
          ) : steps.length === 0 ? (
            <p className="home-page__empty">
              Pronto publicaremos las etapas del proceso.
            </p>
          ) : (
            <div className="home-page__process-viewport">
              <div className="home-page__process-track">
                <ol className="home-page__process-list">
                  {steps.map((step, index) => (
                    <ProcessStepCard
                      key={step._id}
                      step={step}
                      index={index}
                      interactive
                    />
                  ))}
                </ol>
                <ol className="home-page__process-list" aria-hidden="true">
                  {steps.map((step, index) => (
                    <ProcessStepCard
                      key={`${step._id}-copy`}
                      step={step}
                      index={index}
                    />
                  ))}
                </ol>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="home-page__section">
        <div className="container">
          <header className="home-page__section-head home-page__section-head--row">
            <div>
              <h2>Soluciones destacadas</h2>
              <p>
                Acompañamiento integral para poner tu marca en el mercado con
                respaldo industrial.
              </p>
            </div>
            <Button variant="ghost" to="/soluciones">
              Ver todas las soluciones
            </Button>
          </header>

          {servicesLoading ? <HomeSkeleton count={3} /> : null}
          {!servicesLoading && services.length === 0 ? (
            <p className="home-page__empty">
              Pronto publicaremos nuestras soluciones de servicio.
            </p>
          ) : null}
          {!servicesLoading && services.length > 0 ? (
            <div className="home-page__services">
              {services.map((service) => (
                <ServiceCard key={service._id} service={service} />
              ))}
            </div>
          ) : null}
        </div>
      </section>

      <section className="home-page__section home-page__section--light">
        <div className="container">
          {contentLoading ? (
            <HomeSkeleton variant="infra" />
          ) : (
            <div className="home-page__infra">
              <CatalogMedia
                className="home-page__infra-media"
                src={infraImage}
                alt={infraTitle || "Infraestructura Naisad"}
                ratio="4/3"
                preferThumb
              />
              <div className="home-page__infra-copy">
                <h2>{infraTitle || "Infraestructura lista para tu línea"}</h2>
                <p>
                  {infraText ||
                    "Equipos, personal especializado y procesos definidos para acompañarte desde la definición del producto hasta el envasado y etiquetado."}
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      {showTestimonials ? (
        <section className="home-page__section">
          <div className="container">
            <header className="home-page__section-head">
              <h2>Lo que dicen nuestros clientes</h2>
              <p>Marcas que confían en la capacidad y el acompañamiento de Naisad.</p>
            </header>

            {testimonialsLoading ? (
              <div className="home-skel home-skel--testimonial" aria-hidden="true">
                <div className="home-skel__line" />
                <div className="home-skel__line" />
                <div className="home-skel__line home-skel__line--short" />
              </div>
            ) : testimonials.length > 0 ? (
              <div className="home-page__testimonials">
                <figure
                  key={activeTestimonial._id}
                  className="home-page__testimonial"
                >
                  <TestimonialLogo
                    testimonial={activeTestimonial}
                    className="home-page__testimonial-logo"
                  />
                  <span
                    className="home-page__testimonial-quote"
                    aria-hidden="true"
                  >
                    “
                  </span>
                  <blockquote>{activeTestimonial.text}</blockquote>
                  <figcaption>
                    <strong>{activeTestimonial.name}</strong>
                    {activeTestimonial.company ? (
                      <span>{activeTestimonial.company}</span>
                    ) : null}
                  </figcaption>
                </figure>

                {testimonials.length > 1 ? (
                  <div className="home-page__testimonial-nav">
                    <button
                      type="button"
                      aria-label="Testimonio anterior"
                      onClick={() =>
                        setTestimonialIndex(
                          (current) =>
                            (current - 1 + testimonials.length) %
                            testimonials.length
                        )
                      }
                    >
                      ←
                    </button>
                    <div className="home-page__testimonial-dots" role="tablist">
                      {testimonials.map((item, index) => (
                        <button
                          key={item._id}
                          type="button"
                          role="tab"
                          aria-selected={index === testimonialIndex}
                          aria-label={`Ir al testimonio ${index + 1}`}
                          className={
                            index === testimonialIndex
                              ? "is-active"
                              : undefined
                          }
                          onClick={() => setTestimonialIndex(index)}
                        />
                      ))}
                    </div>
                    <button
                      type="button"
                      aria-label="Siguiente testimonio"
                      onClick={() =>
                        setTestimonialIndex(
                          (current) => (current + 1) % testimonials.length
                        )
                      }
                    >
                      →
                    </button>
                  </div>
                ) : null}
                {testimonialsTotal > 5 ? (
                  <Button
                    variant="ghost"
                    className="home-page__testimonials-more"
                    to="/testimonios"
                  >
                    Ver más testimonios
                  </Button>
                ) : null}
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      <section className="home-page__cta">
        <div className="container home-page__cta-inner">
          {contentLoading ? (
            <HomeSkeleton variant="cta" />
          ) : (
            <>
              <h2>{ctaTitle || "¿Listo para fabricar con tu marca?"}</h2>
              <p>
                {ctaText ||
                  "Cuéntanos tu proyecto y un asesor comercial te orientará en el siguiente paso."}
              </p>
              <Button size="lg" to="/contacto#cotizacion">
                Solicitar cotización
              </Button>
            </>
          )}
        </div>
      </section>
    </div>
  );
}

export default HomePage;
