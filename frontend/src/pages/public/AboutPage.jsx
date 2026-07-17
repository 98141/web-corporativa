import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Button from "../../components/common/Button/Button";
import Card from "../../components/common/Card/Card";
import Seo from "../../components/seo/Seo";
import RichText from "../../components/content/RichText";
import Lightbox from "../../components/content/Lightbox";
import CatalogMedia from "../../components/catalog/CatalogMedia";
import { listContentRequest } from "../../services/content.service";
import { listPublicAboutSectionsRequest } from "../../services/aboutSections.service";
import { collectGalleryImages } from "../../utils/content";
import { resolveMediaUrl, toThumbPath } from "../../utils/mediaUrl";
import "./AboutPage.css";
import "./publicPages.css";
import "../../components/catalog/CatalogMedia.css";

function Reveal({ children, className = "" }) {
  const ref = useRef(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion || !("IntersectionObserver" in window)) {
      node.classList.add("is-visible");
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -5% 0px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={`about-page__reveal ${className}`.trim()}>
      {children}
    </div>
  );
}

function groupSections(sections) {
  const groups = [];
  let imageRun = 0;

  sections.forEach((section) => {
    if (section.style === "tarjeta") {
      imageRun = 0;
      const previous = groups.at(-1);
      if (previous?.type === "cards") {
        previous.sections.push(section);
      } else {
        groups.push({ type: "cards", sections: [section] });
      }
      return;
    }

    if (section.style === "imagen") {
      groups.push({
        type: "image",
        section,
        imageSide: imageRun % 2 === 0 ? "left" : "right",
      });
      imageRun += 1;
      return;
    }

    imageRun = 0;
    groups.push({ type: "text", section });
  });

  return groups;
}

function SectionHeading({ section, level = "h2" }) {
  const Heading = level;
  return (
    <header className="about-page__section-heading">
      {section.subtitle ? (
        <p className="about-page__eyebrow">{section.subtitle}</p>
      ) : null}
      <Heading>{section.title}</Heading>
    </header>
  );
}

function AboutPage() {
  const [sections, setSections] = useState([]);
  const [content, setContent] = useState({});
  const [loading, setLoading] = useState(true);
  const [lightboxSrc, setLightboxSrc] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [sectionsResponse, contentResponse] = await Promise.all([
        listPublicAboutSectionsRequest(),
        listContentRequest("nosotros.galeria.", { skipLoading: true }),
      ]);
      setSections(sectionsResponse.data || []);
      setContent(contentResponse.data || {});
    } catch {
      setSections([]);
      setContent({});
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const groups = useMemo(() => groupSections(sections), [sections]);
  const gallery = collectGalleryImages(content, "nosotros.galeria.");

  return (
    <div className="about-page">
      <Seo
        title="Nosotros"
        description="Conoce la historia, misión y capacidad industrial de Industrias Naisad para maquila de marcas privadas."
        path="/nosotros"
      />

      <section className="public-page__hero public-page__hero--short">
        <div className="container">
          <h1>Nosotros</h1>
          <p>
            Capacidad industrial, procesos de higiene y tecnología al servicio de
            tu marca privada.
          </p>
        </div>
      </section>

      {loading ? (
        <section className="public-page__section">
          <div className="container public-page__skel" aria-hidden="true">
            <div className="public-page__skel-line public-page__skel-line--title" />
            <div className="public-page__skel-line" />
            <div className="public-page__skel-line" />
          </div>
        </section>
      ) : (
        groups.map((group, index) => {
          const muted = index % 2 === 1;
          const sectionClass = `public-page__section about-page__dynamic-block ${
            muted ? "public-page__section--muted" : ""
          }`;

          if (group.type === "cards") {
            return (
              <section key={`cards-${group.sections[0]._id}`} className={sectionClass}>
                <Reveal className="container">
                  <div className="about-page__cards">
                    {group.sections.map((section) => (
                      <Card key={section._id} className="about-page__card">
                        <SectionHeading section={section} level="h3" />
                        <RichText html={section.content} />
                      </Card>
                    ))}
                  </div>
                </Reveal>
              </section>
            );
          }

          if (group.type === "image") {
            const section = group.section;
            return (
              <section key={section._id} className={sectionClass}>
                <Reveal
                  className={`container about-page__split about-page__split--image-${group.imageSide}`}
                >
                  <div className="about-page__split-media-wrap">
                    <span className="about-page__media-accent" aria-hidden="true" />
                    <CatalogMedia
                      className="about-page__split-media"
                      src={section.image}
                      alt={section.title}
                      ratio="4/3"
                      preferThumb
                    />
                  </div>
                  <div className="about-page__split-copy">
                    <SectionHeading section={section} />
                    <RichText html={section.content} />
                  </div>
                </Reveal>
              </section>
            );
          }

          const section = group.section;
          return (
            <section key={section._id} className={sectionClass}>
              <Reveal className="container about-page__text-block">
                <SectionHeading section={section} />
                <RichText html={section.content} />
              </Reveal>
            </section>
          );
        })
      )}

      {loading || gallery.length > 0 ? (
        <section className="public-page__section">
          <div className="container">
            <header className="public-page__section-head">
              <h2>Galería</h2>
              <p>Instalaciones, procesos y capacidad de nuestra planta.</p>
            </header>

            {loading ? (
              <div className="about-page__gallery about-page__gallery--skel" aria-hidden="true">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div key={index} className="about-page__gallery-skel" />
                ))}
              </div>
            ) : (
              <div className="about-page__gallery">
                {gallery.map((image, index) => {
                  const thumb = resolveMediaUrl(toThumbPath(image));
                  return (
                    <button
                      key={image}
                      type="button"
                      className="about-page__gallery-item"
                      onClick={() => setLightboxSrc(image)}
                      aria-label={`Ampliar imagen ${index + 1} de la galería`}
                    >
                      <img
                        src={thumb}
                        alt={`Galería Industrias Naisad — imagen ${index + 1}`}
                        width={400}
                        height={400}
                        loading="lazy"
                        decoding="async"
                        onError={(event) => {
                          event.currentTarget.src = resolveMediaUrl(image);
                        }}
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      ) : null}

      <section className="public-page__cta">
        <div className="container public-page__cta-inner">
          <h2>¿Quieres fabricar con tu marca?</h2>
          <p>
            Cuéntanos tu proyecto y un asesor comercial te orientará en el
            siguiente paso.
          </p>
          <Button size="lg" to="/contacto#cotizacion">
            Solicitar cotización
          </Button>
        </div>
      </section>

      {lightboxSrc ? (
        <Lightbox
          src={lightboxSrc}
          alt="Galería Industrias Naisad — imagen ampliada"
          onClose={() => setLightboxSrc("")}
        />
      ) : null}
    </div>
  );
}

export default AboutPage;
